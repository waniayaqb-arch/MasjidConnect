import React, { useEffect, useState } from 'react';
import { SafeAreaView, View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar, TextInput, Alert, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

const C = { forest:'#103F35', emerald:'#176B55', sage:'#A9BDAA', mint:'#E7EFE7', cream:'#F6F5EE', paper:'#FFFFFF', ink:'#20352E', muted:'#718078', gold:'#C5A66A', line:'#E5E9E2', red:'#B65C52' };
// Same calculation as the website (js/prayer-times.js)
const LAT=33.5651,LON=73.0169,TZ=5;
const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
function norm(x){return ((x%360)+360)%360}
function sunPosition(day){const D=day-1;const g=rad(357.529+0.98560028*D),q=280.459+0.98564736*D,L=rad(norm(q+1.915*Math.sin(g)+0.020*Math.sin(2*g))),e=rad(23.439-0.00000036*D);const dec=Math.asin(Math.sin(e)*Math.sin(L));const ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L));const eq=norm(deg(rad(q))-deg(ra));return {dec,eq:(eq>180?eq-360:eq)*4};}
function hourAngle(alt,dec){const c=(Math.sin(rad(alt))-Math.sin(rad(LAT))*Math.sin(dec))/(Math.cos(rad(LAT))*Math.cos(dec));if(c<-1||c>1)return null;return deg(Math.acos(c))/15;}
function calc(date){
const start=new Date(Date.UTC(date.getUTCFullYear(),0,0));const day=Math.floor((date-start)/86400000);const s=sunPosition(day);const noon=12+TZ-LON/15-s.eq/60;
const fajrHA=hourAngle(-18,s.dec),sunriseHA=hourAngle(-0.833,s.dec),sunsetHA=sunriseHA,ishaHA=hourAngle(-18,s.dec);
const asrAlt=deg(Math.atan(1/(2+Math.tan(Math.abs(rad(LAT)-s.dec)))));const asrHA=hourAngle(asrAlt,s.dec);
const fmt=t=>{if(t==null||!Number.isFinite(t))return'—';let mins=Math.round(t*60);mins=((mins%1440)+1440)%1440;const h=Math.floor(mins/60),m=mins%60;return `${String((h%12)||12).padStart(2,'0')}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`};
return {Fajr:fmt(noon-fajrHA),Sunrise:fmt(noon-sunriseHA),Dhuhr:fmt(noon+2/60),Asr:fmt(noon+asrHA),Maghrib:fmt(noon+sunsetHA),Isha:fmt(noon+ishaHA)};
}
const PRAYERS = ['Fajr','Dhuhr','Asr','Maghrib','Isha'];
const serif = Platform.OS === 'ios' ? 'Georgia' : 'serif';

// Pakistan time: shift by UTC+5, then read the UTC fields
const pktNow = () => new Date(Date.now() + TZ*3600000);
const timesFor = d => calc(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())));
const toMinutes = t => { const [h,m,ap] = t.split(/[: ]/); return (Number(h)%12 + (ap==='PM'?12:0))*60 + Number(m); };
function nextPrayer(now) {
  const mins = now.getUTCHours()*60 + now.getUTCMinutes();
  const today = timesFor(now);
  let name = PRAYERS.find(p => toMinutes(today[p]) > mins);
  let time = name && today[name];
  let left = name && toMinutes(time) - mins;
  if (!name) { name = 'Fajr'; time = timesFor(new Date(now.getTime()+86400000)).Fajr; left = 1440 - mins + toMinutes(time); }
  const h = Math.floor(left/60), m = left%60;
  return { name, time, label: h ? `In ${h} h ${m} min` : `In ${m} min` };
}

// Same sample content as the website
const announcements = [
 {tag:'COMMUNITY',title:'Weekly community gathering',body:'Join a community programme focused on learning, reflection and connection.'},
 {tag:'NOTICE',title:'Prayer hall reminder',body:'Please help keep the prayer area clean, peaceful and welcoming.'},
 {tag:'REMINDER',title:'Volunteer opportunities',body:'Community members are welcome to support upcoming initiatives.'}
];
const events = [
 {tag:'EDUCATION',title:'Quran learning session',body:'A welcoming learning session for community members.'},
 {tag:'COMMUNITY',title:'Community gathering',body:'Connect with neighbours and take part in community life.'},
 {tag:'CHARITY',title:'Community support drive',body:'Help make a positive difference through collective effort.'}
];
const nav = [{id:'Home',ico:'⌂'},{id:'Prayer Times',ico:'◷'},{id:'Announcements',ico:'▤'},{id:'Community',ico:'♧'},{id:'More',ico:'⋯'}];

// Show reminders even while the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner:true, shouldShowList:true, shouldPlaySound:true, shouldSetBadge:false }),
});

// Schedule reminders for the next 7 days (iOS keeps at most 64 pending)
async function scheduleReminders() {
  if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync('prayers', { name:'Prayer reminders', importance:Notifications.AndroidImportance.HIGH });
  await Notifications.cancelAllScheduledNotificationsAsync();
  const now = pktNow();
  for (let d=0; d<7; d++) {
    const midnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()+d);
    const times = timesFor(new Date(midnight));
    for (const p of PRAYERS) {
      const date = new Date(midnight + toMinutes(times[p])*60000 - TZ*3600000);
      if (date.getTime() <= Date.now()) continue;
      await Notifications.scheduleNotificationAsync({
        content: { title:`${p} prayer`, body:`It is time for ${p} (${times[p]}).`, sound:true },
        trigger: { type:Notifications.SchedulableTriggerInputTypes.DATE, date, channelId:'prayers' },
      });
    }
  }
}

function Pill({children, color=C.mint}) { return <View style={[s.pill,{backgroundColor:color}]}><Text style={s.pillText}>{children}</Text></View>; }
function Section({title,action,onPress}) { return <View style={s.sectionHead}><Text style={s.sectionTitle}>{title}</Text>{action ? <TouchableOpacity onPress={onPress}><Text style={s.action}>{action}</Text></TouchableOpacity>:null}</View>; }
function Card({children,style}) { return <View style={[s.card,style]}>{children}</View>; }
function Primary({title,onPress}) { return <TouchableOpacity style={s.primary} onPress={onPress}><Text style={s.primaryText}>{title}</Text></TouchableOpacity>; }

export default function App() {
 const [screen,setScreen] = useState('Home');
 const [more,setMore] = useState('More');
 const [query,setQuery] = useState('');
 const [rsvp,setRsvp] = useState({});
 const [saved,setSaved] = useState(false);
 const [notice,setNotice] = useState(false);
 const [donation,setDonation] = useState('25');
 const [message,setMessage] = useState('');
 const [today,setToday] = useState(pktNow);
 useEffect(()=>{ const id=setInterval(()=>setToday(pktNow()),15000); return ()=>clearInterval(id); },[]);
 const times = timesFor(today);
 const next = nextPrayer(today);
 // If reminders are already scheduled, keep them on and top them up
 useEffect(()=>{ Notifications.getAllScheduledNotificationsAsync().then(list=>{ if(list.length){ setNotice(true); return scheduleReminders(); } }).catch(()=>{}); },[]);
 const toggleReminders = async ()=>{
  try {
   if(notice){ await Notifications.cancelAllScheduledNotificationsAsync(); setNotice(false); return; }
   const { granted } = await Notifications.requestPermissionsAsync();
   if(!granted){ Alert.alert('Notifications are off','Allow notifications in your phone settings, then try again.'); return; }
   await scheduleReminders();
   await Notifications.scheduleNotificationAsync({ content:{ title:'Reminders are on', body:'You will be notified at each prayer time.' }, trigger:{ type:Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds:5, channelId:'prayers' } });
   setNotice(true);
  } catch(e) { Alert.alert('Could not set reminders', String(e.message || e)); }
 };
 const dateLabel = today.toLocaleDateString('en-PK',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
 const go = (v)=>{setScreen(v); if(v!=='More')setMore(v);};
 const heading = (title,sub) => <View style={s.pageHead}><Text style={s.eyebrow}>MASJIDCONNECT</Text><Text style={s.h1}>{title}</Text>{sub?<Text style={s.sub}>{sub}</Text>:null}</View>;

 const Home = () => <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
   <View style={s.hero}><Text style={s.heroEyebrow}>ASSALAMU ALAIKUM</Text><Text style={s.heroTitle}>A stronger community{'\n'}begins with <Text style={{color:C.sage,fontStyle:'italic'}}>connection.</Text></Text><Text style={s.heroSub}>{dateLabel}</Text><View style={s.heroBottom}><View><Text style={s.heroSmall}>NEXT PRAYER</Text><Text style={s.nextPrayer}>{next.name} · {next.time}</Text></View><Pill color="#DCE9DD">{next.label}</Pill></View></View>
   <Section title="Today's prayer times" action="Full timetable" onPress={()=>go('Prayer Times')}/>
   <Card>{PRAYERS.map((p,i)=><View key={p} style={[s.prayerRow,i===4&&{borderBottomWidth:0}]}><View style={s.prayerName}><View style={s.dot}/><Text style={s.bodyStrong}>{p}</Text></View><Text style={s.time}>{times[p]}</Text></View>)}</Card>
   <Section title="From the mosque" action="All updates" onPress={()=>go('Announcements')}/>
   {announcements.slice(0,2).map((a,i)=><Card key={i}><Pill>{a.tag}</Pill><Text style={s.cardTitle}>{a.title}</Text><Text style={s.body}>{a.body}</Text></Card>)}
   <Section title="Coming together" action="View events" onPress={()=>go('Events')}/>
   <Card style={s.eventCard}><Text style={s.eyebrow}>{events[0].tag}</Text><Text style={s.cardTitle}>{events[0].title}</Text><Text style={s.body}>{events[0].body}</Text><Primary title="Explore community events" onPress={()=>go('Events')}/></Card>
 </ScrollView>;

 const Prayer = () => <ScrollView contentContainerStyle={s.content}>{heading('Prayer times','Daily salah schedule and congregation details.')}<Card style={s.location}><Text style={s.locationTitle}>Rawalpindi, Pakistan</Text><Text style={s.meta}>{dateLabel} · Asia/Karachi</Text></Card><View style={s.notice}><Text style={s.noticeTitle}>Prayer schedule</Text><Text style={s.noticeText}>Calculated estimates (Karachi method, Hanafi Asr). Confirm the official timetable and Iqamah with your local mosque.</Text></View><Card>{PRAYERS.map((p,i)=><View key={p} style={[s.prayerLarge,i===4&&{borderBottomWidth:0}]}><Text style={s.bodyStrong}>{p}</Text><Text style={s.time}>{times[p]}</Text></View>)}</Card><Section title="Weekly congregation" /><Card><Text style={s.bodyStrong}>Jummah prayer</Text><Text style={s.body}>Timings to be confirmed by the mosque.</Text><Text style={s.meta}>Please verify weekly announcements for changes.</Text></Card></ScrollView>;

 const Announce = () => <ScrollView contentContainerStyle={s.content}>{heading('Announcements','Important updates from your mosque.')}<TextInput style={s.search} placeholder="Search announcements" value={query} onChangeText={setQuery}/>{announcements.filter(a=>(a.title+a.body).toLowerCase().includes(query.toLowerCase())).map((a,i)=><Card key={i}><Pill>{a.tag}</Pill><Text style={s.cardTitle}>{a.title}</Text><Text style={s.body}>{a.body}</Text></Card>)}</ScrollView>;

 const Community = () => <ScrollView contentContainerStyle={s.content}>{heading('Community','Find ways to connect, learn and contribute.')}<Card><Text style={s.cardTitle}>A place for everyone</Text><Text style={s.body}>Join local activities, volunteer initiatives and learning circles. Together we strengthen our neighbourhood.</Text></Card><Section title="Community spaces"/>{[['Volunteer','Support mosque activities and local initiatives.','Join a team'],['Learning circles','Quran, seerah and family learning sessions.','Explore classes'],['Community support','Share resources and help neighbours in need.','Get involved']].map((x,i)=><Card key={i}><Text style={s.cardTitle}>{x[0]}</Text><Text style={s.body}>{x[1]}</Text><TouchableOpacity onPress={()=>Alert.alert(x[0], 'Please contact the mosque office to participate.')}><Text style={s.action}>{x[2]} →</Text></TouchableOpacity></Card>)}</ScrollView>;

 const Events = () => <ScrollView contentContainerStyle={s.content}>{heading('Events','Gatherings, learning and shared moments.')}{events.map((e,i)=><Card key={i}><Pill>{e.tag}</Pill><Text style={s.cardTitle}>{e.title}</Text><Text style={s.body}>{e.body}</Text><TouchableOpacity onPress={()=>setRsvp({...rsvp,[i]:!rsvp[i]})}><Text style={s.action}>{rsvp[i]?'✓ You are interested':'I am interested →'}</Text></TouchableOpacity></Card>)}</ScrollView>;

 const Ramadan = () => <ScrollView contentContainerStyle={s.content}>{heading('Ramadan','A month of reflection, worship and generosity.')}<View style={s.ramadan}><Text style={s.eyebrow}>RAMADAN PLANNER</Text><Text style={s.ramadanTitle}>Prepare your heart.</Text><Text style={s.ramadanSub}>Sehri and Iftar times vary by date and local moon sighting. Follow your mosque's confirmed timetable.</Text></View><Section title="Daily reminders"/>{[['Suhoor','Make time for a nourishing pre-dawn meal.'],['Quran','Set a realistic daily recitation goal.'],['Charity','Share your blessings with those in need.'],['Iftar','Break your fast with the community.']].map((x,i)=><Card key={i}><Text style={s.cardTitle}>{x[0]}</Text><Text style={s.body}>{x[1]}</Text></Card>)}</ScrollView>;

 const Donations = () => <ScrollView contentContainerStyle={s.content}>{heading('Give generously','Support the services that bring our community together.')}<Card><Text style={s.cardTitle}>Choose an amount</Text><View style={s.amounts}>{['10','25','50','100'].map(v=><TouchableOpacity key={v} onPress={()=>setDonation(v)} style={[s.amount,donation===v&&s.amountActive]}><Text style={[s.amountText,donation===v&&{color:'#fff'}]}>${v}</Text></TouchableOpacity>)}</View><Text style={s.meta}>Donation processing is not connected in this student prototype.</Text><Primary title={`Continue with $${donation}`} onPress={()=>Alert.alert('Demo only','No payment has been taken. Connect a secure payment provider before real use.')}/></Card><Card><Text style={s.cardTitle}>Where your support goes</Text><Text style={s.body}>Prayer space · Education · Community care · Facilities</Text></Card></ScrollView>;

 const Profile = () => <ScrollView contentContainerStyle={s.content}>{heading('Your profile','Manage your MasjidConnect preferences.')}<Card><View style={s.avatar}><Text style={s.avatarText}>M</Text></View><Text style={[s.cardTitle,{textAlign:'center'}]}>Community member</Text><Text style={[s.meta,{textAlign:'center'}]}>Welcome to MasjidConnect</Text></Card><Section title="Preferences"/><Card><TouchableOpacity style={s.setting} onPress={toggleReminders}><Text style={s.bodyStrong}>Prayer reminders</Text><Pill color={notice?'#DCE9DD':'#F1E9E6'}>{notice?'Enabled':'Disabled'}</Pill></TouchableOpacity><TouchableOpacity style={s.setting} onPress={()=>setSaved(!saved)}><Text style={s.bodyStrong}>Save announcements</Text><Pill>{saved?'Saved':'Not saved'}</Pill></TouchableOpacity><TouchableOpacity style={s.setting} onPress={()=>Alert.alert('Language','English is selected in this prototype.')}><Text style={s.bodyStrong}>Language</Text><Text style={s.action}>English →</Text></TouchableOpacity></Card></ScrollView>;

 const Contact = () => <ScrollView contentContainerStyle={s.content}>{heading('Contact the mosque','We would be glad to hear from you.')}<Card><Text style={s.cardTitle}>Send a message</Text><TextInput style={s.field} placeholder="Your name"/><TextInput style={s.field} placeholder="Email address" keyboardType="email-address"/><TextInput style={[s.field,{height:110,textAlignVertical:'top'}]} placeholder="How can we help?" multiline value={message} onChangeText={setMessage}/><Primary title="Send message" onPress={()=>Alert.alert('Demo form','This form is a front-end prototype and does not send messages.')}/></Card><Card><Text style={s.cardTitle}>Visit us</Text><Text style={s.body}>Please contact your local mosque office for address and office hours.</Text></Card></ScrollView>;

 const More = () => <ScrollView contentContainerStyle={s.content}>{heading('Explore more','Helpful information and mosque services.')}{[['Jummah','Friday prayer schedule'],['Ramadan','Seasonal worship guide'],['Events','Community gatherings'],['Donations','Support mosque services'],['Profile','Your preferences'],['Contact','Get in touch']].map(([v,d])=><TouchableOpacity key={v} style={s.moreItem} onPress={()=>go(v)}><View><Text style={s.bodyStrong}>{v}</Text><Text style={s.meta}>{d}</Text></View><Text style={s.action}>→</Text></TouchableOpacity>)}</ScrollView>;

 const Jummah = () => <ScrollView contentContainerStyle={s.content}>{heading('Jummah prayer','Friday congregation information.')}<Card style={s.jummah}><Text style={s.eyebrow}>FRIDAY</Text><Text style={s.ramadanTitle}>A blessed gathering.</Text><Text style={s.body}>Khutbah and congregation schedules may change. Check the latest mosque announcement before travelling.</Text></Card><Card><Text style={s.cardTitle}>Friday schedule</Text><Text style={s.body}>To be confirmed by the mosque.</Text></Card></ScrollView>;

 let content = screen==='Home'?Home():screen==='Prayer Times'?Prayer():screen==='Announcements'?Announce():screen==='Community'?Community():screen==='Events'?Events():screen==='Ramadan'?Ramadan():screen==='Donations'?Donations():screen==='Profile'?Profile():screen==='Contact'?Contact():screen==='Jummah'?Jummah():More();
 return <SafeAreaView style={s.safe}><StatusBar barStyle="light-content" backgroundColor={C.forest}/><View style={s.topbar}><View style={{flexDirection:'row',alignItems:'center',gap:11}}><View style={s.mark}><Text style={s.markText}>م</Text></View><View><Text style={s.brand}>Masjid<Text style={{color:C.gold}}>Connect</Text></Text><Text style={s.brandSub}>FAITH · COMMUNITY · CONNECTION</Text></View></View><TouchableOpacity onPress={()=>Alert.alert('Notifications','You are all caught up.')} style={s.bell}><Text style={{fontSize:19,color:C.forest}}>♧</Text></TouchableOpacity></View><View style={{flex:1}}>{content}</View><View style={s.tabbar}>{nav.map(n=><TouchableOpacity key={n.id} onPress={()=>go(n.id)} style={s.tab}><Text style={[s.tabIcon,screen===n.id&&s.tabSelected]}>{n.ico}</Text><Text style={[s.tabLabel,screen===n.id&&s.tabLabelSelected]}>{n.id}</Text></TouchableOpacity>)}</View></SafeAreaView>;
}

const s=StyleSheet.create({
 mark:{width:40,height:40,borderRadius:11,backgroundColor:'#E7EFE7',alignItems:'center',justifyContent:'center'},markText:{fontSize:22,color:C.forest},
 safe:{flex:1,backgroundColor:C.cream},topbar:{backgroundColor:C.forest,paddingHorizontal:22,paddingVertical:14,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},brand:{fontFamily:serif,fontSize:23,fontWeight:'800',color:'#fff',letterSpacing:-.6},brandSub:{fontSize:8,color:'#C5D4C9',letterSpacing:2,marginTop:3},bell:{width:38,height:38,borderRadius:20,backgroundColor:'#E7EFE7',alignItems:'center',justifyContent:'center'},content:{padding:20,paddingBottom:30},hero:{backgroundColor:C.forest,borderRadius:22,padding:23,marginBottom:25,overflow:'hidden'},heroEyebrow:{fontSize:10,letterSpacing:2,color:'#C8D8CB',fontWeight:'700'},heroTitle:{fontFamily:serif,fontSize:32,lineHeight:38,color:'#fff',fontWeight:'700',marginTop:12,letterSpacing:-.7},heroSub:{color:'#D4E0D6',marginTop:12,fontSize:12},heroBottom:{borderTopWidth:1,borderTopColor:'#45695E',marginTop:22,paddingTop:16,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},heroSmall:{fontSize:9,color:'#BFD0C4',letterSpacing:1.5},nextPrayer:{fontSize:16,color:'#fff',fontWeight:'700',marginTop:5},sectionHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:9,marginBottom:12},sectionTitle:{fontFamily:serif,fontSize:18,color:C.ink,fontWeight:'700',letterSpacing:-.3},action:{color:C.emerald,fontWeight:'700',fontSize:12,marginTop:8},card:{backgroundColor:C.paper,borderRadius:17,padding:17,marginBottom:12,borderWidth:1,borderColor:'#EEF0EA'},pill:{alignSelf:'flex-start',backgroundColor:C.mint,paddingHorizontal:10,paddingVertical:5,borderRadius:20,marginBottom:10},pillText:{fontSize:9,fontWeight:'800',letterSpacing:1,color:C.emerald},cardTitle:{fontSize:17,fontWeight:'700',color:C.ink,marginTop:5,marginBottom:6},body:{fontSize:13,lineHeight:20,color:C.muted},bodyStrong:{fontSize:14,fontWeight:'700',color:C.ink},meta:{fontSize:11,color:'#89958D',marginTop:9},prayerRow:{flexDirection:'row',alignItems:'center',paddingVertical:12,borderBottomWidth:1,borderBottomColor:C.line},prayerName:{flex:1,flexDirection:'row',alignItems:'center'},dot:{width:7,height:7,borderRadius:5,backgroundColor:C.sage,marginRight:10},time:{fontSize:13,fontWeight:'700',color:C.ink},iqamah:{fontSize:11,color:C.emerald,marginLeft:10},pageHead:{marginBottom:20},eyebrow:{fontSize:9,letterSpacing:2,color:C.emerald,fontWeight:'800'},h1:{fontFamily:serif,fontSize:30,fontWeight:'700',color:C.ink,marginTop:7,letterSpacing:-.8},sub:{fontSize:13,color:C.muted,marginTop:7,lineHeight:19},location:{backgroundColor:C.mint},locationTitle:{fontWeight:'700',fontSize:15,color:C.forest},notice:{backgroundColor:'#F0EBDD',borderRadius:14,padding:14,marginBottom:13},noticeTitle:{fontWeight:'700',color:'#66583B',fontSize:13,marginBottom:4},noticeText:{fontSize:12,color:'#766B54',lineHeight:18},prayerLarge:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingVertical:15,borderBottomWidth:1,borderBottomColor:C.line},search:{backgroundColor:'#fff',borderColor:C.line,borderWidth:1,borderRadius:12,padding:13,marginBottom:14,fontSize:13},eventCard:{backgroundColor:'#EDF2EA'},primary:{backgroundColor:C.emerald,borderRadius:12,paddingVertical:13,alignItems:'center',marginTop:15},primaryText:{color:'#fff',fontWeight:'700',fontSize:13},eventRow:{flexDirection:'row',gap:14},dateBox:{width:55,height:62,backgroundColor:C.mint,borderRadius:12,alignItems:'center',justifyContent:'center'},dateDay:{fontSize:23,fontWeight:'800',color:C.forest},dateMonth:{fontSize:9,fontWeight:'800',letterSpacing:1,color:C.emerald},ramadan:{backgroundColor:C.forest,padding:23,borderRadius:20,marginBottom:23},ramadanTitle:{fontFamily:serif,fontSize:28,fontWeight:'700',color:'#fff',marginVertical:12},ramadanSub:{fontSize:13,lineHeight:20,color:'#D6E2D8'},amounts:{flexDirection:'row',gap:8,marginVertical:18},amount:{flex:1,padding:13,backgroundColor:C.mint,borderRadius:10,alignItems:'center'},amountActive:{backgroundColor:C.emerald},amountText:{fontWeight:'700',color:C.forest},avatar:{width:65,height:65,borderRadius:35,backgroundColor:C.mint,alignSelf:'center',alignItems:'center',justifyContent:'center',marginBottom:10},avatarText:{fontSize:25,fontWeight:'800',color:C.emerald},setting:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingVertical:14,borderBottomWidth:1,borderBottomColor:C.line},field:{backgroundColor:C.cream,borderRadius:10,padding:13,marginTop:12,color:C.ink,fontSize:13},moreItem:{backgroundColor:'#fff',padding:17,borderRadius:14,marginBottom:10,flexDirection:'row',justifyContent:'space-between',alignItems:'center',borderWidth:1,borderColor:C.line},jummah:{backgroundColor:C.forest,padding:22},tabbar:{height:67,backgroundColor:'#fff',borderTopWidth:1,borderTopColor:C.line,flexDirection:'row',justifyContent:'space-around',alignItems:'center',paddingBottom:5},tab:{alignItems:'center',justifyContent:'center',flex:1},tabIcon:{fontSize:21,color:'#98A49C'},tabSelected:{color:C.emerald,fontWeight:'800'},tabLabel:{fontSize:9,color:'#89958D',marginTop:3},tabLabelSelected:{color:C.emerald,fontWeight:'800'}
});