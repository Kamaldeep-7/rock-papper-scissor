import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Icon } from '../ui/Icons.jsx'
import { Avatar } from '../ui/Avatar.jsx'
import { Art, Card, NeonButton, ScriptHero, SectionTitle, Toggle } from '../ui/Neon.jsx'
import { ACHIEVEMENTS } from '../game/achievements.js'
import { getTodaysChallenge } from '../game/dailyChallenges.js'
import { getStats, getSnapshot, getUnlocked, getDailyDoneDate } from '../storage.js'
import { colors, font, glow } from '../theme.js'

const artHome = require('../../assets/design/art-home.jpg')
const artAwards = require('../../assets/design/art-awards.jpg')
const artSettings = require('../../assets/design/art-settings.jpg')

/* ---------------- Home ---------------- */
export function Home({ name, avatarId, onPlayer, onCpu, onFriend, onDaily }) {
  const challenge = getTodaysChallenge()
  const done = getDailyDoneDate() === challenge.date
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
      <Art source={artHome} ratio={0.95} />
      <View style={[s.pad, { gap: 16, marginTop: -30 }]}>
        <NeonButton tone="pink" icon="monitor" title="Play vs CPU" onPress={onCpu} />
        <NeonButton tone="teal" icon="users-f" title="Play with Friend" onPress={onFriend} />
        <NeonButton
          tone={done ? 'done' : 'gold'}
          icon="cal"
          title="Daily Challenge"
          subtitle={done ? 'Completed today ✓' : challenge.desc}
          onPress={() => onDaily(challenge, done)}
        />
        <PlayerCard name={name} avatarId={avatarId} onPress={onPlayer} />
      </View>
    </ScrollView>
  )
}

function PlayerCard({ name, avatarId, onPress, pencil, label = 'Player' }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => pressed && { transform: [{ scale: 0.98 }] }} accessibilityLabel={`Player ${name}. Change avatar or name`}>
      <LinearGradient
        colors={['rgba(155,60,255,0.3)', 'rgba(38,22,72,0.9)']}
        start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }}
        style={[s.pcard, glow(colors.purple, 12, 8)]}
      >
        <View>
          <Avatar id={avatarId} size={56} />
          {pencil && <View style={s.pencil}><Text style={{ fontSize: 12, color: '#fff' }}>✎</Text></View>}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.small}>{label}</Text>
          <Text style={s.pname} numberOfLines={1}>{name}</Text>
        </View>
        <View style={s.edit}><Text style={s.editTxt}>Change</Text></View>
      </LinearGradient>
    </Pressable>
  )
}


/* ---------------- Awards ---------------- */
export function Awards() {
  const snap = getSnapshot()
  const unlocked = new Set(getUnlocked().map((a) => a.id))
  const got = ACHIEVEMENTS.filter((a) => unlocked.has(a.id)).length
  const pct = Math.round((got / ACHIEVEMENTS.length) * 100)
  const sorted = [...ACHIEVEMENTS].sort((a, b) => (unlocked.has(b.id) ? 1 : 0) - (unlocked.has(a.id) ? 1 : 0))
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
      <Art source={artAwards} ratio={0.77} />
      <View style={[s.pad, { marginTop: -18 }]}>
        <Card style={glow(colors.pink, 10, 6)}>
          <Text style={s.cardTitle}>Achievements</Text>
          <Text style={s.sub}>{got} of {ACHIEVEMENTS.length} Unlocked</Text>
          <View style={s.progrow}>
            <View style={s.pbar}>
              <LinearGradient colors={[colors.pink, '#ff7ad0']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: '100%', width: `${pct}%`, borderRadius: 99 }} />
            </View>
            <Text style={s.pct}>{pct}%</Text>
          </View>
        </Card>
        <View style={{ gap: 10, marginTop: 14 }}>
          {sorted.map((a) => {
            const has = unlocked.has(a.id)
            const [cur, target] = a.progress(snap)
            return (
              <View key={a.id} style={s.li}>
                <Text style={[s.em, !has && { opacity: 0.45 }]}>{a.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={s.liTitle}>{a.name}</Text>
                  <Text style={s.liDesc}>{a.desc}</Text>
                  {!has && target > 1 && (
                    <View style={s.mini}><View style={{ height: '100%', width: `${Math.min(100, Math.round((cur / target) * 100))}%`, backgroundColor: colors.pink }} /></View>
                  )}
                </View>
                {has
                  ? <View style={[s.ok, glow(colors.green, 8, 6)]}><Icon name="check" size={16} color="#fff" strokeWidth={3} /></View>
                  : <Icon name="lock" size={22} color="#d7cdea" />}
              </View>
            )
          })}
        </View>
      </View>
    </ScrollView>
  )
}

/* ---------------- Profile ---------------- */
export function Profile({ name, avatarId, onEdit, onReset }) {
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
      <ScriptHero title="Profile" />
      <View style={[s.pad, { paddingTop: 20 }]}>
        <PlayerCard name={name} avatarId={avatarId} onPress={onEdit} pencil label="Player name" />
        <StatBlock icon="monitor" color={colors.pink} title="vs CPU" stats={getStats('cpu')} />
        <StatBlock icon="users" color={colors.teal} title="vs Friend" stats={getStats('friend')} teal />
        <Pressable onPress={onReset} style={s.ghost}>
          <Text style={s.ghostTxt}>Reset stats and awards</Text>
        </Pressable>
      </View>
    </ScrollView>
  )
}

function StatBlock({ icon, color, title, stats, teal }) {
  const played = stats.matchWins + stats.matchLosses
  return (
    <>
      <SectionTitle icon={icon} color={color} style={{ marginTop: 22 }}>{title}</SectionTitle>
      <Card tone={teal ? 'teal' : 'pink'}>
        <View style={s.nums}>
          <Num value={stats.matchWins} label="Matches won" />
          <Num value={stats.wins} label="Rounds won" />
          <Num value={stats.currentStreak} label="Streak" />
        </View>
        <View style={s.subline}>
          <Text style={s.small}>{played} played</Text>
          <Text style={s.small}>Best streak {stats.bestStreak}</Text>
        </View>
      </Card>
    </>
  )
}

function Num({ value, label }) {
  return (
    <View style={s.num}>
      <Text style={s.numVal}>{value}</Text>
      <Text style={s.small}>{label}</Text>
    </View>
  )
}

/* ---------------- Settings ---------------- */
export function Settings({ sound, notifications, onSound, onNotifications, onPrefs, onAbout }) {
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
      <Art source={artSettings} ratio={0.74} />
      <View style={[s.pad, { gap: 10, marginTop: -14 }]}>
        <Row icon="music" label="Sound & Music"><Toggle value={sound} onChange={onSound} /></Row>
        <Row icon="bell" label="Notifications"><Toggle value={notifications} onChange={onNotifications} /></Row>
        <Row icon="pad" label="Game Preferences" onPress={onPrefs} />
        <Row icon="info" label="About" onPress={onAbout} />
      </View>
    </ScrollView>
  )
}

function Row({ icon, label, onPress, children }) {
  const content = (
    <>
      <Icon name={icon} size={26} color="#f2eaff" />
      <Text style={s.rowTxt}>{label}</Text>
      {children || <View style={{ marginLeft: 'auto' }}><Icon name="chev" size={22} color="#fff" /></View>}
    </>
  )
  return onPress
    ? <Pressable style={({ pressed }) => [s.srow, pressed && { opacity: 0.8 }]} onPress={onPress}>{content}</Pressable>
    : <View style={s.srow}>{content}</View>
}

const s = StyleSheet.create({
  pad: { paddingHorizontal: 16 },
  cardTitle: { fontFamily: font.hd, fontSize: 21, color: '#fff' },
  sub: { fontFamily: font.tx, fontSize: 15, color: colors.muted },
  progrow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 10 },
  pbar: { flex: 1, height: 10, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.12)', overflow: 'hidden' },
  pct: { fontFamily: font.hdItalic, fontSize: 22, color: '#fff' },
  li: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.edge },
  em: { width: 42, textAlign: 'center', fontSize: 28 },
  liTitle: { fontFamily: font.hd, fontSize: 17, color: '#fff' },
  liDesc: { fontFamily: font.tx, fontSize: 14, color: colors.muted },
  mini: { height: 4, borderRadius: 9, backgroundColor: 'rgba(255,255,255,0.12)', marginTop: 6, overflow: 'hidden', maxWidth: 160 },
  ok: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  prof: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  pencil: { position: 'absolute', right: -2, bottom: -2, width: 24, height: 24, borderRadius: 12, backgroundColor: colors.pink, borderWidth: 2, borderColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  pcard: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 18, borderWidth: 1.5, borderColor: 'rgba(180,139,255,0.65)' },
  pname: { fontFamily: font.hdItalic, fontSize: 24, color: '#fff' },
  edit: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1.5, borderColor: colors.pink, backgroundColor: 'rgba(255,63,180,0.18)' },
  editTxt: { fontFamily: font.hd, fontSize: 13, color: '#fff' },
  small: { fontFamily: font.tx, fontSize: 13, color: colors.muted },
  nameInput: { fontFamily: font.hdItalic, fontSize: 24, color: '#fff', borderBottomWidth: 1.5, borderBottomColor: colors.edge, borderStyle: 'dashed', paddingVertical: 2 },
  nums: { flexDirection: 'row', gap: 8 },
  num: { flex: 1, backgroundColor: colors.panel2, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  numVal: { fontFamily: font.hdItalic, fontSize: 28, color: '#fff' },
  subline: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  ghost: { marginTop: 16, borderWidth: 1, borderColor: 'rgba(255,90,110,0.5)', backgroundColor: 'rgba(255,90,110,0.08)', borderRadius: 14, padding: 13, alignItems: 'center' },
  ghostTxt: { fontFamily: font.txSemi, color: '#ff8a9a', fontSize: 15 },
  srow: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16, borderRadius: 14, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.edge },
  rowTxt: { fontFamily: font.hdSemi, fontSize: 18, color: '#fff' },
})
