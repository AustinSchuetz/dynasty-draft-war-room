import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  Star, RefreshCw, Wifi, WifiOff, Search, Activity, ChevronRight,
  Settings2, Trophy, Users, Clock, AlertTriangle, CheckCircle2, Circle
} from "lucide-react";

/* =========================================================================
   DYNASTY SF + TE-PREMIUM POWER RANKINGS  (Austin's startup league)
   Format: QB RB RB WR WR TE FLX FLX SFLX  •  TE Premium (+0.5 PPR for TE)
   Pool: veterans + 2025 rookie class.  2026 rookies EXCLUDED (per league rules).
   Synthesis of consensus: KeepTradeCut crowdsourced SF values, FantasyPros
   100+ expert ECR, Dynasty Nerds, Sharp Football SF/TEP Top 300 — re-weighted
   for Superflex (QBs up) and TE Premium (TEs up), then ordered by my own judgment.
   Tiers are mine. Adjust freely — this is a starting point, not gospel.
   ========================================================================= */

// [name, pos, team, age, tier, note?]
const R = [
  ["Ja'Marr Chase","WR","CIN",26,1,"The dynasty WR1 — elite target share in his prime with Burrow."],
  ["Bijan Robinson","RB","ATL",24,1,"Three-down workhorse, top overall asset; rare ageless-RB profile."],
  ["Josh Allen","QB","BUF",30,1,"The SF QB1; 6-pt pass TDs widen his edge. Rushing floor, now with D.J. Moore."],
  ["Jahmyr Gibbs","RB","DET",24,1,"Explosive, dual-threat, elite efficiency. Cornerstone RB."],
  ["Jaxon Smith-Njigba","WR","SEA",24,1,"Ascended to a true alpha WR1; young and locked into volume."],
  ["Drake Maye","QB","NE",24,1,"Ascending franchise SF QB with rushing upside — buy the breakout."],
  ["Jayden Daniels","QB","WAS",25,1,"Elite rushing QB, young; locked-in SF top-5 QB."],
  ["Puka Nacua","WR","LAR",25,2,"Target monster when healthy; durability is the only knock."],
  ["Malik Nabers","WR","NYG",23,2,"Generational target volume; QB play is the only ceiling cap."],
  ["Brock Bowers","TE","LV",23,2,"TE PREMIUM cheat code — WR-level usage at TE. Massive in this format."],
  ["Amon-Ra St. Brown","WR","DET",27,2,"PPR machine, ironclad target share. Still in his prime."],
  ["Caleb Williams","QB","CHI",25,2,"Top-tier dynasty SF QB on age + draft pedigree; year-3 leap."],
  ["Justin Jefferson","WR","MIN",27,2,"Best pure WR talent; QB room (Murray/McCarthy) caps near-term ceiling."],
  ["Joe Burrow","QB","CIN",30,2,"Elite pass-TD volume — 6-pt TDs boost him; injury history is the dynasty caveat."],
  ["Jaxson Dart","QB","NYG",23,2,"Major dynasty riser — consensus moved him into the top ~15; young SF QB with rushing juice."],
  ["Lamar Jackson","QB","BAL",29,3,"Still a weekly league-winner; age starts to factor for dynasty."],
  ["Ashton Jeanty","RB","LV",22,3,"Three-down bell-cow entering year 2; youngest elite RB asset."],
  ["Trey McBride","TE","ARI",27,3,"TEP monster — top-2 TE on volume; near-WR scoring."],
  ["CeeDee Lamb","WR","DAL",27,3,"Locked-in WR1 volume; still squarely in his prime."],
  ["Patrick Mahomes","QB","KC",31,3,"Coming off a major injury, but still the floor of all floors in SF; elite long-term."],
  ["Drake London","WR","ATL",25,3,"Just signed a monster extension; ascending true alpha."],
  ["Justin Herbert","QB","LAC",28,3,"Volume passer with rushing juice; reliable SF starter."],
  ["De'Von Achane","RB","MIA",25,3,"Elite per-touch; full-PPR receiving floor. Offense/QB questions add risk."],
  ["Nico Collins","WR","HOU",27,3,"Big-bodied WR1 when healthy; alpha target in Houston."],
  ["Jalen Hurts","QB","PHI",28,3,"Rushing TDs keep the SF floor high behind a great line."],
  ["Bo Nix","QB","DEN",26,3,"Productive young SF starter; just added Jaylen Waddle."],
  ["Jordan Love","QB","GB",28,3,"Solid SF starter with upside in a young, deep offense."],
  ["C.J. Stroud","QB","HOU",24,3,"Buy-low volume passer — 6-pt TDs + 300-yd bonuses reward him; talent says rebound."],
  ["Omarion Hampton","RB","LAC",23,4,"Workhorse entering year 2; ascending RB1 profile."],
  ["Jonathan Taylor","RB","IND",27,4,"Still a top producer; volume-dependent and aging into the cliff zone."],
  ["Brock Purdy","QB","SF",26,4,"Efficient; value tied to a loaded (if injury-prone) SF offense."],
  ["Tetairoa McMillan","WR","CAR",23,4,"Year-2 breakout the creator camp ranks above market — ascending alpha."],
  ["Emeka Egbuka","WR","TB",24,4,"Polished year-2 WR climbing the TB pecking order."],
  ["Trevor Lawrence","QB","JAX",27,4,"Bounce-back SF starter; pedigree + supporting cast trending up."],
  ["Garrett Wilson","WR","NYJ",26,5,"Elite separator; QB situation (Geno) caps the ceiling again."],
  ["Ladd McConkey","WR","LAC",25,5,"Efficient, ascending WR1 for Herbert; great age."],
  ["James Cook","RB","BUF",27,5,"TD-dependent but heavy usage in a great offense."],
  ["Quinshon Judkins","RB","CLE",23,5,"Workhorse year-2 back; QB/offense is the only cap."],
  ["George Pickens","WR","DAL",25,5,"Alpha talent now in Dallas; ascending with elite athleticism."],
  ["Chris Olave","WR","NO",26,5,"Separator with WR1 upside if health and QB cooperate."],
  ["DeVonta Smith","WR","PHI",28,5,"Steady, reliable target in a strong offense."],
  ["Kenneth Walker III","RB","KC",26,5,"New home in KC — explosive back in a premier offense."],
  ["Tyler Warren","TE","IND",24,5,"TEP riser — young, athletic, ascending year-2 TE."],
  ["Colston Loveland","TE","CHI",22,5,"Youngest premium TE asset; TEP + Caleb upside."],
  ["Marvin Harrison Jr.","WR","ARI",24,6,"Creator buy-low — betting traits + draft capital over a slow start."],
  ["Brian Thomas Jr.","WR","JAX",24,6,"Big-play alpha; volatile but high-ceiling WR1 upside."],
  ["A.J. Brown","WR","PHI",29,6,"Still elite on a per-target basis; age the only concern."],
  ["Breece Hall","RB","NYJ",25,6,"Talented dual-threat; usage/QB have capped the ceiling."],
  ["Sam LaPorta","TE","DET",25,6,"TEP value — efficient young TE in a great offense."],
  ["Jaylen Waddle","WR","DEN",28,6,"New role in Denver with Nix; high-end WR2 with WR1 weeks."],
  ["Rome Odunze","WR","CHI",24,6,"Ascending year-3 alpha-in-waiting with Caleb."],
  ["Tucker Kraft","TE","GB",25,6,"TEP breakout — ascending receiving TE in Green Bay."],
  ["Travis Hunter","WR","JAX",23,6,"Elite athlete, year-2 WR usage trending up; boom upside."],
  ["Bucky Irving","RB","TB",23,6,"Efficient, ascending dual-threat back; great age."],
  ["Kyren Williams","RB","LAR",26,6,"Volume king in LA; efficiency/competition are the risks."],
  ["Xavier Worthy","WR","KC",23,6,"Speed + ascending role in KC; year-3 leap candidate."],
  ["Tee Higgins","WR","CIN",27,6,"Elite WR2 on a per-target basis tied to Burrow."],
  ["Josh Jacobs","RB","GB",28,6,"Reliable workhorse; aging but still heavily involved."],
  ["David Njoku","TE","CLE",29,6,"TEP starter — strong target share when healthy."],
  ["Saquon Barkley","RB","PHI",29,6,"Still an elite producer behind a great line; age is the only dynasty knock."],
  ["Michael Penix Jr.","QB","ATL",26,6,"Young SF starter with arm talent; weapons around him."],
  ["J.J. McCarthy","QB","MIN",23,6,"Year-2 upside but a real Kyler Murray competition cloud."],
  ["Cam Ward","QB","TEN",24,6,"Year-2 SF dev QB with arm talent; speculative upside."],
  ["Chase Brown","RB","CIN",26,6,"Lead back in a pass-heavy offense; receiving floor."],
  ["Jameson Williams","WR","DET",25,7,"Explosive ascending WR2; big-play ceiling in Detroit."],
  ["TreVeyon Henderson","RB","NE",23,7,"Year-2 back with three-down upside; ascending."],
  ["Mark Andrews","TE","BAL",30,7,"TEP — TD-dependent but still a quality starter; age matters."],
  ["T.J. Hockenson","TE","MIN",28,7,"TEP starter when healthy; strong target share."],
  ["Dalton Kincaid","TE","BUF",26,7,"TEP upside — ascending receiving TE in Buffalo."],
  ["Zay Flowers","WR","BAL",25,7,"Ascending separator tied to Lamar's offense."],
  ["Davante Adams","WR","SF",33,7,"Still productive but firmly on the dynasty age cliff."],
  ["Jordan Addison","WR","MIN",24,7,"Efficient ascending WR2; great age in a good offense."],
  ["Courtland Sutton","WR","DEN",30,7,"Reliable veteran target; age caps the long-term value."],
  ["DK Metcalf","WR","PIT",28,7,"Big-bodied alpha; QB situation is the swing factor."],
  ["Kyle Pitts","TE","ATL",25,7,"TEP dart with elite athleticism; perpetual breakout tease."],
  ["Christian McCaffrey","RB","SF",30,7,"Elite when healthy with a full-PPR receiving floor; win-now as he ages."],
  ["Brandon Aiyuk","WR","SF",28,7,"Talented WR2 coming off a major injury; bounce-back upside."],
  ["Khalil Shakir","WR","BUF",26,7,"Reliable PPR floor in Buffalo's offense."],
  ["Jaylen Warren","RB","PIT",27,7,"Ascending dual-threat with a real receiving role."],
  ["George Kittle","TE","SF",32,8,"TEP — still elite per-target, but age is a real dynasty risk."],
  ["Terry McLaurin","WR","WAS",30,8,"Quality target with Daniels; age is the concern."],
  ["Calvin Ridley","WR","TEN",31,8,"Volume veteran; age and QB cap the upside."],
  ["Jerry Jeudy","WR","CLE",27,8,"Volume-dependent; QB room is the swing."],
  ["D.J. Moore","WR","BUF",29,8,"New home with Allen; high-floor WR2 if healthy."],
  ["Tony Pollard","RB","TEN",29,8,"Volume back; efficiency and age trending the wrong way."],
  ["Aaron Jones","RB","MIN",31,8,"Still useful, re-signed in MIN; pure age cliff risk."],
  ["David Montgomery","RB","HOU",29,8,"TD-heavy early-down role; backfield is split."],
  ["Keon Coleman","WR","BUF",23,8,"Young, big-bodied upside flier in Buffalo."],
  ["Matthew Golden","WR","GB",23,8,"Year-2 speed flier in a crowded GB room."],
  ["Jayden Reed","WR","GB",26,8,"Explosive but volatile in a committee."],
  ["RJ Harvey","RB","DEN",25,8,"Year-2 receiving back with standalone value."],
  ["Cam Skattebo","RB","NYG",24,8,"Bruising year-2 back with goal-line + receiving work."],
  ["Isiah Pacheco","RB","KC",27,8,"Role murky with Walker added; talent still there."],
  ["Joe Mixon","RB","HOU",30,8,"Volume veteran; age and health are mounting risks."],
  ["Jake Ferguson","TE","DAL",27,8,"TEP — steady target volume in Dallas."],
  ["Dak Prescott","QB","DAL",32,8,"Reliable SF starter near-term; not a dynasty builder."],
  ["Baker Mayfield","QB","TB",31,8,"Productive SF starter; short dynasty shelf life."],
  ["Jared Goff","QB","DET",31,8,"High-floor passer in a great offense; age limits dynasty value."],
  ["Kyler Murray","QB","MIN",28,8,"New MIN home but a McCarthy competition; rushing upside if he wins."],
  ["Derrick Henry","RB","BAL",32,8,"Still a monster near-term; pure win-now, minimal dynasty equity."],
  ["Alvin Kamara","RB","NO",31,8,"Volume + receiving floor, but the age cliff is here."],
  ["James Conner","RB","ARI",31,8,"Efficient lead back; age and durability are the risks."],
  ["Cooper Kupp","WR","SEA",32,8,"Reunited with Darnold in Seattle; win-now target volume."],
  ["Chris Godwin","WR","TB",30,8,"PPR floor when healthy; coming off a serious injury."],
  ["Evan Engram","TE","DEN",31,8,"TEP target hog in Denver's offense; win-now value."],
  ["Jakobi Meyers","WR","LV",29,8,"Reliable target volume; limited ceiling."],
  ["Wan'Dale Robinson","WR","NYG",25,8,"PPR floor in the slot; low ceiling."],
  ["Keenan Allen","WR","LAC",34,8,"Reliable PPR veteran; no dynasty equity."],
  ["Jayden Higgins","WR","HOU",23,9,"Year-2 size/upside flier opposite Collins."],
  ["Luther Burden III","WR","CHI",22,9,"Young separator flier with Caleb; deep upside."],
  ["Ricky Pearsall","WR","SF",25,9,"Ascending role in SF; year-3 opportunity."],
  ["Marvin Mims Jr.","WR","DEN",24,9,"Big-play gadget with ascending snaps."],
  ["Rashee Rice","WR","KC",26,9,"Elite per-route talent; off-field/role risk."],
  ["Jaylen Wright","RB","MIA",23,9,"Explosive change-of-pace with upside if Achane misses time."],
  ["Trey Benson","RB","ARI",23,9,"Year-3 handcuff with standalone flashes."],
  ["Tyrone Tracy Jr.","RB","NYG",26,9,"Passing-down role; depends on Skattebo split."],
  ["Kaleb Johnson","RB","PIT",23,9,"Year-2 back competing for early-down work."],
  ["Tank Bigsby","RB","JAX",24,9,"Early-down/TD role in Jacksonville."],
  ["Zach Charbonnet","RB","SEA",25,9,"High-end handcuff with standalone receiving value."],
  ["Jordan Mason","RB","MIN",26,9,"Power back; value spikes if Jones fades."],
  ["Pat Freiermuth","TE","PIT",27,9,"TEP — steady mid-range starter."],
  ["Dallas Goedert","TE","PHI",31,9,"TEP veteran; efficient but aging."],
  ["Isaiah Likely","TE","BAL",26,9,"TEP upside if/when he gets a standalone role."],
  ["Brenton Strange","TE","JAX",25,9,"Ascending young TEP option in Jacksonville."],
  ["Mason Taylor","TE","NYJ",22,9,"Youngest TEP dart throw; year-2 dev."],
  ["Travis Kelce","TE","KC",36,9,"Still productive but a pure win-now veteran; no dynasty equity."],
  ["Anthony Richardson","QB","IND",24,9,"Boom/bust SF lottery ticket; rushing ceiling if he wins the job."],
  ["Shedeur Sanders","QB","CLE",24,9,"Speculative SF dev QB; murky path to snaps."],
  ["Dillon Gabriel","QB","CLE",25,9,"Deep SF dev flier in a crowded room."],
  ["Geno Smith","QB","NYJ",35,9,"Win-now bridge starter; no dynasty equity."],
  ["Tua Tagovailoa","QB","ATL",28,9,"Efficient when healthy; durability + situation cloud the value."],
  ["Daniel Jones","QB","IND",29,9,"Surprised in 2025; streaming SF value, low ceiling."],
  ["Sam Darnold","QB","SEA",29,9,"Useful SF streamer in a good offense."],
  ["Tyreek Hill","WR","MIA",32,9,"Name value remains, but firmly on the age cliff."],
  ["Mike Evans","WR","SF",33,9,"New SF home; pure win-now veteran."],
  ["Michael Pittman Jr.","WR","PIT",28,9,"Volume WR2 in a new Pittsburgh role."],
  ["Stefon Diggs","WR","NE",32,9,"Veteran target for Maye; short shelf life."],
  ["Deebo Samuel","WR","WAS",30,9,"Gadget usage with Daniels; aging dual-threat."],
  ["Romeo Doubs","WR","NE",26,9,"New NE target for Maye; ascending opportunity."],
  ["Rashid Shaheed","WR","SEA",27,9,"Deep-threat returning to Seattle; big-play spike weeks."],
  ["Jauan Jennings","WR","SF",28,9,"Sticky possession role in SF."],
  ["Najee Harris","RB","LAC",28,9,"Volume early-down back; efficiency lacking."],
  ["Brian Robinson Jr.","RB","SF",27,9,"Early-down/TD role; committee risk."],
  ["Rhamondre Stevenson","RB","NE",28,9,"Veteran committee back; fading workload."],
  ["D'Andre Swift","RB","CHI",27,9,"Pass-game role keeps a PPR floor."],
  ["J.K. Dobbins","RB","DEN",27,9,"Re-signed in DEN; talented but injury-prone."],
  ["Tyjae Spears","RB","TEN",25,9,"Explosive change-of-pace with upside."],
  ["Blake Corum","RB","LAR",24,9,"Primary handcuff to Kyren; standalone-light."],
  ["Jaydon Blue","RB","DAL",23,9,"Year-2 speed back with receiving upside."],
  ["Cole Kmet","TE","CHI",27,9,"TEP — middling target share with Loveland added."],
  ["Cade Otton","TE","TB",26,9,"TEP — low ceiling behind the WRs."],
  ["Hunter Henry","TE","NE",31,9,"TEP veteran with steady but capped usage."],
  ["Theo Johnson","TE","NYG",24,9,"Young TEP dart with an ascending role."],
  ["Jonnu Smith","TE","PIT",31,9,"TEP veteran; usage-dependent."],
  ["Tank Dell","WR","HOU",26,9,"Big-play upside if fully recovered and on the field."],
  ["Adonai Mitchell","WR","IND",24,9,"Toolsy year-3 flier needing a role."],
  ["Christian Kirk","WR","SF",29,9,"Veteran slot piece; capped role."],
  ["Quentin Johnston","WR","LAC",24,9,"Year-4 flier with red-zone spike weeks."],
  ["Tory Horton","WR","SEA",23,9,"Year-2 deep-league upside flier."],
  ["Jack Bech","WR","LV",23,9,"Year-2 dart with target growth potential."],
  ["Roman Wilson","WR","PIT",24,9,"Deep-league breakout flier."],
  ["Josh Downs","WR","IND",24,9,"Reliable slot with a PPR floor."],
  ["Justin Fields","QB","KC",27,9,"Traded to KC; rushing upside and a path to early starts if Mahomes misses time."],
  ["Malik Willis","QB","MIA",26,9,"Signed in MIA with a real path to starts; rushing ability makes him an ascending SF flier."],
  ["Chuba Hubbard","RB","CAR",26,10,"Carolina's lead back; volume floor with limited ceiling."],
  ["Rico Dowdle","RB","PIT",27,10,"Pushed for real touches after a strong stretch; committee."],
  ["Braelon Allen","RB","NYJ",22,10,"Young power back; an injury away from RB2 value."],
  ["Isaac Guerendo","RB","SF",25,10,"Explosive SF backup with league-winning upside if CMC sits."],
  ["Tyler Allgeier","RB","ATL",25,10,"Bijan's handcuff with standalone TD work."],
  ["Christian Watson","WR","GB",26,10,"Big-play deep threat in Green Bay's committee."],
  ["Darnell Mooney","WR","ATL",28,10,"Field-stretcher opposite London."],
  ["Xavier Legette","WR","CAR",24,10,"Year-2 size/upside outside in Carolina."],
  ["Jalen McMillan","WR","TB",24,10,"Year-2 riser in a deep Tampa room."],
  ["Cooper Rush","QB","BAL",36,10,"Win-now bridge/backup; SF streamer only."],
  ["Matthew Stafford","QB","LAR",38,10,"Win-now SF starter; no dynasty equity."],
  ["Zach Ertz","TE","WAS",35,10,"Red-zone target for Daniels; win-now only."],
  ["Dalton Schultz","TE","HOU",29,10,"Steady TEP floor in Houston."],
  ["Chigoziem Okonkwo","TE","TEN",26,10,"Athletic, ascending TEP option."],
  ["Harold Fannin Jr.","TE","CLE",21,10,"Youngest TEP stash; year-2 receiving upside."],
  ["Cedric Tillman","WR","CLE",25,10,"Flashed lead-target stretches in Cleveland."],
  ["Troy Franklin","WR","DEN",23,10,"Ascending year-3 deep threat with Nix."],
  ["Joshua Palmer","WR","BUF",26,10,"Reliable veteran target in Buffalo."],
  ["Roschon Johnson","RB","CHI",25,10,"Goal-line + passing-down role in Chicago."],
  ["Justice Hill","RB","BAL",28,10,"Passing-down back behind Henry; spike-week value."],
  ["Will Levis","QB","TEN",26,10,"Backup with arm/rushing upside if Ward stumbles."],
  ["Aidan O'Connell","QB","LV",27,10,"Steady backup; SF streamer with injury upside."],
  ["Bhayshul Tuten","RB","JAX",23,11,"Explosive year-2 back chasing the lead role."],
  ["Dylan Sampson","RB","CLE",22,11,"Year-2 back with receiving juice in a murky backfield."],
  ["Ollie Gordon II","RB","MIA",22,11,"Power back; value spikes if Achane misses time."],
  ["Kendre Miller","RB","NO",24,11,"Talented but injury-prone change-of-pace."],
  ["Ray Davis","RB","BUF",25,11,"Hall's handcuff with standalone flashes."],
  ["MarShawn Lloyd","RB","GB",24,11,"Upside stash in a Green Bay committee."],
  ["Zamir White","RB","LV",26,11,"Depth behind Jeanty; standalone-light."],
  ["Jaleel McLaughlin","RB","DEN",25,11,"Change-of-pace receiving back in Denver."],
  ["Tre Tucker","WR","LV",24,11,"Ascending vertical role in Las Vegas."],
  ["Michael Wilson","WR","ARI",25,11,"Steady WR2-type opposite the top targets."],
  ["Alec Pierce","WR","IND",25,11,"Deep-ball specialist with spike weeks."],
  ["Calvin Austin III","WR","PIT",26,11,"Field-stretcher with an ascending role."],
  ["Andrei Iosivas","WR","CIN",26,11,"Red-zone size in a high-powered offense."],
  ["Elic Ayomanor","WR","TEN",22,11,"Year-2 outside WR with Ward; upside flier."],
  ["Jalen Coker","WR","CAR",24,11,"Undrafted riser carving out Carolina snaps."],
  ["Dontayvion Wicks","WR","GB",25,11,"Boom/bust depth in the GB rotation."],
  ["Cade Stover","TE","HOU",25,11,"Ascending blocking/receiving TE behind Schultz."],
  ["Ja'Tavion Sanders","TE","CAR",23,11,"Young TEP with an ascending role in Carolina."],
  ["Terrance Ferguson","TE","LAR",23,11,"Year-2 receiving TE stash in LA."],
  ["Oronde Gadsden II","TE","LAC",23,11,"Big-slot TEP upside in the Chargers' offense."],
  ["Spencer Rattler","QB","NO",25,11,"Young SF dev/streamer with a real path to snaps."],
  ["Jake Browning","QB","CIN",30,11,"High-end backup; league-winner if Burrow sits."],
  ["Dameon Pierce","RB","HOU",25,11,"Power back depth; committee risk."],
  ["Audric Estime","RB","DEN",23,11,"Bruising depth back with TD upside."],
  ["DJ Giddens","RB","IND",23,11,"Year-2 back with three-down traits."],
  ["Woody Marks","RB","HOU",24,11,"Receiving back with standalone PPR value."],
  ["Devin Neal","RB","NO",23,11,"Year-2 committee back in New Orleans."],
  ["Tyler Goodson","RB","IND",25,12,"Passing-down change-of-pace; spike-week receiving."],
  ["Kimani Vidal","RB","LAC",24,12,"Ascending depth back with standalone flashes."],
  ["Sean Tucker","RB","TB",25,12,"Explosive backup with receiving upside."],
  ["Emanuel Wilson","RB","GB",26,12,"Power depth in the GB committee."],
  ["Will Shipley","RB","PHI",24,12,"Saquon's handcuff; league-winner if he sits."],
  ["Antonio Gibson","RB","NE",27,12,"Receiving back depth in New England."],
  ["Jordan James","RB","SF",23,12,"Year-2 SF depth with upside in a great scheme."],
  ["Jarquez Hunter","RB","LAR",23,12,"Year-2 back behind Kyren; handcuff value."],
  ["Kyle Monangai","RB","CHI",23,12,"Year-2 grinder competing for Chicago carries."],
  ["Keaton Mitchell","RB","BAL",24,12,"Explosive change-of-pace if healthy."],
  ["Raheem Mostert","RB","LV",34,12,"Veteran speed depth; win-now only."],
  ["Russell Wilson","QB","NYG",37,12,"Win-now bridge; SF streamer with no dynasty equity."],
  ["Jameis Winston","QB","NYG",32,12,"High-variance backup; league-winner in spot starts."],
  ["Mac Jones","QB","SF",28,12,"Quality backup behind Purdy; injury-upside flier."],
  ["Joe Flacco","QB","CLE",41,12,"Veteran spot-starter; pure win-now streamer."],
  ["Jacoby Brissett","QB","ARI",33,12,"Steady veteran backup; SF streaming value."],
  ["Aaron Rodgers","QB","PIT",42,12,"Status uncertain; win-now only if he plays."],
  ["Marcus Mariota","QB","WAS",32,12,"Rushing-capable backup behind Daniels."],
  ["Gardner Minshew","QB","ARI",30,12,"Journeyman backup; deep SF streamer."],
  ["Kenny Pickett","QB","CLE",27,12,"Former first-rounder fighting for snaps."],
  ["Tanner McKee","QB","PHI",25,12,"Intriguing developmental backup behind Hurts."],
  ["Hendon Hooker","QB","DET",28,12,"Dev backup; deep dynasty SF lottery ticket."],
  ["Demario Douglas","WR","NE",25,12,"Quick slot with a PPR floor for Maye."],
  ["Adam Thielen","WR","MIN",35,13,"Veteran possession target; win-now PPR only."],
  ["Brandin Cooks","WR","NO",33,13,"Veteran field-stretcher; limited shelf life."],
  ["Amari Cooper","WR","FA",31,13,"Veteran separator; value tied to a landing spot."],
  ["DeAndre Hopkins","WR","FA",34,13,"Red-zone savvy veteran; win-now only."],
  ["Jalen Tolbert","WR","DAL",26,13,"Rotational outside WR with spike weeks."],
  ["Tutu Atwell","WR","LAR",26,13,"Speed gadget in the Rams' offense."],
  ["Jalen Nailor","WR","MIN",26,13,"Deep-ball flier in a strong offense."],
  ["Kayshon Boutte","WR","NE",24,13,"Year-3 outside WR carving a role with Maye."],
  ["Malik Washington","WR","MIA",24,13,"Ascending slot with PPR upside."],
  ["Luke McCaffrey","WR","WAS",24,13,"Year-2 slot stash in Washington."],
  ["Jacob Cowing","WR","SF",25,13,"Quick gadget depth in San Francisco."],
  ["Savion Williams","WR","GB",24,13,"Big, toolsy year-2 gadget flier."],
  ["Parker Washington","WR","JAX",24,13,"Slot depth with return-game value."],
  ["Dyami Brown","WR","JAX",26,13,"Vertical speed with spike-week ceiling."],
  ["Elijah Moore","WR","BUF",26,13,"Veteran depth with a PPR floor."],
  ["Darius Slayton","WR","NYG",29,13,"Reliable deep threat; low ceiling."],
  ["Greg Dortch","WR","DET",28,13,"Slot depth with occasional spike games."],
  ["Mike Gesicki","TE","CIN",30,13,"TEP — receiving role in a high-powered offense."],
  ["Juwan Johnson","TE","NO",29,13,"TEP starter-ish target volume in New Orleans."],
  ["Will Dissly","TE","LAC",30,13,"TEP — steady chain-mover for Herbert."],
  ["Luke Musgrave","TE","GB",26,13,"Athletic TEP upside if he wins the GB job."],
  ["Michael Mayer","TE","LV",24,13,"Young TEP stash behind Bowers."],
  ["AJ Barner","TE","SEA",24,13,"Ascending young TEP option in Seattle."],
  ["Noah Gray","TE","KC",27,13,"TEP — secondary KC target with TD upside."],
  ["Elijah Arroyo","TE","SEA",23,13,"Year-2 receiving TE stash."],
  ["Gunnar Helm","TE","TEN",23,13,"Year-2 TEP dart with Ward."],
  ["Sincere McCormick","RB","LV",24,13,"Depth back with flashes when given work."],
  ["Pierre Strong Jr.","RB","CLE",27,13,"Passing-down depth; injury upside."],
  ["Emari Demercado","RB","ARI",27,13,"Receiving back depth behind Conner."],
  ["Hassan Haskins","RB","LAC",26,13,"Goal-line depth with TD spikes."],
  ["Phil Mafah","RB","DAL",23,13,"Year-2 power depth in Dallas."],
  ["Sam Howell","QB","MIN",25,13,"Backup with starter reps on his resume."],
  ["Jordan Travis","QB","NYJ",25,13,"Developmental SF stash if healthy."],
  ["Jordan Whittington","WR","LAR",24,14,"Versatile depth with a PPR floor."],
  ["Ryan Flournoy","WR","DAL",24,14,"Toolsy year-2 deep flier."],
  ["Devontez Walker","WR","CAR",24,14,"Year-2 vertical flier needing a role."],
  ["Ja'Lynn Polk","WR","NE",24,14,"Year-2 bounce-back flier with Maye."],
  ["Malachi Corley","WR","NYJ",24,14,"YAC-heavy gadget flier."],
  ["Jermaine Burton","WR","CIN",24,14,"Talented but buried year-2 flier."],
  ["Brenden Rice","WR","LAC",24,14,"Year-2 outside flier; pedigree upside."],
  ["Tyquan Thornton","WR","KC",25,14,"Vertical speed dart in KC."],
  ["Ainias Smith","WR","PHI",24,14,"Slot/return depth flier."],
  ["Bub Means","WR","NO",24,14,"Big outside flier with upside."],
  ["Xavier Hutchinson","WR","HOU",26,14,"Depth target with occasional spikes."],
  ["KaVontae Turpin","WR","DAL",29,14,"Gadget/return value with explosive plays."],
  ["Allen Lazard","WR","NYJ",30,14,"Veteran red-zone depth."],
  ["Noah Brown","WR","WAS",30,14,"Veteran depth with a defined role."],
  ["Tim Patrick","TE","DET",32,14,"Veteran WR depth; limited ceiling."],
  ["Olamide Zaccheaus","WR","ATL",28,14,"Slot/depth veteran flier."],
  ["Quez Watkins","WR","PIT",27,14,"Speed depth flier."],
  ["Craig Reynolds","RB","DET",30,14,"Veteran depth back behind Montgomery/Gibbs."],
  ["Deuce Vaughn","RB","DAL",24,14,"Tiny change-of-pace flier."],
  ["Israel Abanikanda","RB","FA",23,14,"Athletic depth flier needing a home."],
  ["Chris Rodriguez Jr.","RB","WAS",25,14,"Goal-line depth flier."],
  ["Dare Ogunbowale","RB","HOU",31,14,"Veteran passing-down depth."],
  ["Daniel Bellinger","TE","NYG",25,14,"Blocking TE with low-end TEP value."],
  ["Foster Moreau","TE","HOU",28,14,"Veteran TEP depth with TD upside."],
  ["Colby Parkinson","TE","LAR",26,14,"TEP depth behind the WRs."],
  ["Jeremy Ruckert","TE","NYJ",25,14,"Ascending blocking/receiving TE stash."],
  ["Tip Reiman","TE","ARI",24,14,"Young blocking TE with sleeper TEP upside."],
  ["Brevin Jordan","TE","HOU",26,14,"Athletic TEP flier behind Schultz."],
  ["Greg Dulcich","TE","DEN",26,14,"Boom/bust TEP flier if healthy."],
  ["Dawson Knox","TE","BUF",29,14,"TEP TD-dependent veteran depth."],
  ["Darren Waller","TE","MIA",33,14,"Returned veteran; TEP upside if engaged."],
  ["Charlie Kolar","TE","BAL",25,14,"Deep TEP stash behind Andrews/Likely."],
  ["Ben Sinnott","TE","WAS",24,14,"Year-2 move TE flier with Daniels."],
  ["Kyle Trask","QB","TB",28,14,"Deep backup SF flier behind Mayfield."],
  ["Jarrett Stidham","QB","DEN",29,14,"Veteran backup; deep SF streamer."],
  ["Drew Lock","QB","SEA",29,14,"Veteran backup; injury-upside flier."],
  ["Tyrod Taylor","QB","NYJ",36,14,"Veteran backup; rushing-capable streamer."],
  ["Kareem Hunt","RB","KC",30,14,"Veteran short-yardage/TD depth."],
  ["Trey Sermon","RB","IND",26,14,"Depth back with spot-start upside."],
  ["Kene Nwangwu","RB","DAL",28,14,"Return ace with explosive flashes."],
  ["Tyler Badie","RB","DEN",25,14,"Receiving-back depth flier."],
  ["Marquez Valdes-Scantling","WR","KC",31,14,"Veteran deep-threat depth."],
  ["Rondale Moore","WR","MIN",26,14,"Gadget slot returning from injury."],
  ["John Metchie III","WR","HOU",25,14,"Year-3 slot flier looking for a role."],
  ["David Bell","WR","CLE",25,14,"Depth flier in Cleveland."],
  ["Cedrick Wilson Jr.","WR","NO",30,14,"Veteran depth target."],
  ["Skyy Moore","WR","KC",25,14,"Buried depth flier with pedigree."],
  ["Xavier Gipson","WR","NYJ",25,14,"Return/depth flier."],
  ["Jalen Brooks","WR","DAL",25,14,"Outside depth flier in Dallas."],
  ["Anthony Gould","WR","IND",24,14,"Speedy return/depth flier."],
  ["Erick All Jr.","TE","CIN",25,14,"Athletic TEP flier when healthy."],
  ["Davis Allen","TE","LAR",25,14,"Depth TE flier behind Parkinson."],
  ["Luke Schoonmaker","TE","DAL",26,14,"Ascending depth TE behind Ferguson."],
  ["Donald Parham Jr.","TE","LAC",28,14,"Big red-zone TE flier."],
  ["Tommy DeVito","QB","NYG",27,14,"Deep backup; emergency SF flier."],
  ["Bailey Zappe","QB","KC",27,14,"Deep backup QB flier."],
  ["Carson Wentz","QB","FA",33,14,"Veteran backup; deep SF streamer."],
  ["Desmond Ridder","QB","FA",26,14,"Journeyman backup flier."],
];

const TIER_LABELS = {
  1: "TIER 1 · Foundational",
  2: "TIER 2 · Elite",
  3: "TIER 3 · Cornerstones",
  4: "TIER 4 · Premium Starters",
  5: "TIER 5 · Strong Starters",
  6: "TIER 6 · Solid Starters",
  7: "TIER 7 · Upside / Depth",
  8: "TIER 8 · Win-Now / Veterans",
  9: "TIER 9 · Fliers & Dart Throws",
  10: "TIER 10 · Rotational & Upside Depth",
  11: "TIER 11 · Bench Depth & Committee",
  12: "TIER 12 · Handcuffs & Backup QBs",
  13: "TIER 13 · Deep Stashes",
  14: "TIER 14 · Deep-League Fliers",
};

/* ----------------------------- helpers ----------------------------- */
const SUFFIXES = new Set(["jr", "sr", "ii", "iii", "iv", "v"]);
function normName(s) {
  return (s || "")
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/['’`.]/g, "")
    .replace(/[^a-z\s-]/g, " ")
    .replace(/-/g, " ")
    .split(/\s+/).filter((w) => w && !SUFFIXES.has(w))
    .join(" ").trim();
}
function keyOf(name, pos) { return `${normName(name)}|${(pos || "").toUpperCase()}`; }

// Build the ranked list with overall rank + positional rank.
const BASE_RANKINGS = (() => {
  const posCount = {};
  return R.map((row, i) => {
    const [name, pos, team, age, tier, note] = row;
    posCount[pos] = (posCount[pos] || 0) + 1;
    return {
      defRank: i + 1,
      rank: i + 1,
      name, pos, team, age, tier,
      note: note || "",
      posRank: posCount[pos],
      key: keyOf(name, pos),
    };
  });
})();
// Tier that the DEFAULT board has at each overall position — lets custom moves
// inherit a sensible tier so the grouped views stay monotonic.
const DEFAULT_TIER_AT_RANK = BASE_RANKINGS.map((p) => p.tier);

const POS_META = {
  QB: { c: "#ff5470", label: "QB" },
  RB: { c: "#21d4a0", label: "RB" },
  WR: { c: "#4dabf7", label: "WR" },
  TE: { c: "#ffa94d", label: "TE" },
};
const posColor = (p) => (POS_META[p]?.c) || "#8b94a3";
const POS_FULL = { QB: "Quarterbacks", RB: "Running Backs", WR: "Wide Receivers", TE: "Tight Ends" };

const SLEEPER = "https://api.sleeper.app/v1";
const PRESET_LEAGUE = "1364684629952458752"; // Austin's 2026 startup — auto-connects on first open

// Source priority: creator-consensus weighted, market value shown as a check
const SOURCES = [
  { name: "Flock Fantasy", note: "creator network — primary", url: "https://www.flockfantasy.com/" },
  { name: "Fantasy Stock Exchange", note: "creator (Flock)" },
  { name: "Dynasty Land", note: "creator (Flock)" },
  { name: "KeepTradeCut", note: "market value check", url: "https://keeptradecut.com/dynasty-rankings" },
];

// League scoring — `hot` flags the non-standard / value-moving settings.
const SCORING = [
  { grp: "Passing", items: [
    { k: "Pass yd", v: "+0.04 (1 / 25)" },
    { k: "Pass TD", v: "+6", hot: true },
    { k: "INT", v: "−1", hot: true },
    { k: "2-PT", v: "+2" },
  ]},
  { grp: "Rushing", items: [
    { k: "Rush yd", v: "+0.1 (1 / 10)" },
    { k: "Rush TD", v: "+6" },
  ]},
  { grp: "Receiving", items: [
    { k: "Reception", v: "+1 (full PPR)", hot: true },
    { k: "Rec yd", v: "+0.1 (1 / 10)" },
    { k: "Rec TD", v: "+6" },
    { k: "TE reception", v: "+0.5 bonus", hot: true },
  ]},
  { grp: "Bonuses", items: [
    { k: "100-yd rush game", v: "+5", hot: true },
    { k: "100-yd rec game", v: "+5", hot: true },
    { k: "300-yd pass game", v: "+5", hot: true },
    { k: "Fumble lost", v: "−2" },
  ]},
];

async function jget(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Sleeper ${res.status}`);
  return res.json();
}

// persistent storage wrappers (degrade gracefully if unavailable)
const store = {
  async get(k) {
    try { const r = await window.storage.get(k); return r ? JSON.parse(r.value) : null; }
    catch { return null; }
  },
  async set(k, v) {
    try { await window.storage.set(k, JSON.stringify(v)); } catch { /* no-op */ }
  },
};

// Cross-device sync via a Netlify function backed by Netlify Blobs.
// Falls back silently (local-only) when the function isn't reachable (e.g. opened as a local file).
const SYNC_API = "/.netlify/functions/state";
const remote = {
  async get(key) {
    try {
      const r = await fetch(`${SYNC_API}?key=${encodeURIComponent(key)}`, { cache: "no-store" });
      if (!r.ok) return undefined;            // reachable but error -> treat as no data
      return await r.json();                   // stored object, or null if empty
    } catch { return undefined; }              // unreachable -> undefined (stay local)
  },
  async set(key, value) {
    try {
      const r = await fetch(`${SYNC_API}?key=${encodeURIComponent(key)}`, {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(value),
      });
      return r.ok;
    } catch { return false; }
  },
};

/* ----------------------------- styles ----------------------------- */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&family=Archivo:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600;700&display=swap');
.wr-root{
  --bg:#0a0c10; --panel:#13161d; --panel2:#191d26; --line:#262c38;
  --txt:#e9edf3; --muted:#8a93a3; --live:#23e6a8; --clock:#ffb020;
  --hot:#ff4d6d;
  font-family:'Archivo',system-ui,sans-serif; color:var(--txt);
  background:
    radial-gradient(1100px 520px at 85% -8%, rgba(35,230,168,.07), transparent 60%),
    radial-gradient(900px 500px at 5% 110%, rgba(77,171,247,.06), transparent 55%),
    linear-gradient(0deg,var(--bg),var(--bg));
  min-height:100vh; padding:16px; box-sizing:border-box;
}
.wr-root *{box-sizing:border-box}
.wr-disp{font-family:'Oswald',sans-serif;text-transform:uppercase;letter-spacing:.02em}
.wr-mono{font-family:'JetBrains Mono',ui-monospace,monospace}
.wr-wrap{max-width:1340px;margin:0 auto}
.wr-card{background:linear-gradient(180deg,var(--panel),#10131a);border:1px solid var(--line);border-radius:14px}
.wr-soft{box-shadow:0 18px 40px -24px rgba(0,0,0,.9)}

/* header */
.wr-top{display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:14px 18px;margin-bottom:14px}
.wr-logo{display:flex;align-items:center;gap:12px}
.wr-logo h1{font-size:26px;margin:0;line-height:1;font-weight:700}
.wr-logo .sub{font-size:11px;color:var(--muted);letter-spacing:.18em;margin-top:4px}
.wr-dot{width:10px;height:10px;border-radius:50%;background:var(--muted);box-shadow:0 0 0 0 rgba(35,230,168,.5)}
.wr-dot.live{background:var(--live);animation:pulse 1.8s infinite}
@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(35,230,168,.55)}70%{box-shadow:0 0 0 10px rgba(35,230,168,0)}100%{box-shadow:0 0 0 0 rgba(35,230,168,0)}}
.wr-chips{display:flex;gap:8px;flex-wrap:wrap;margin-left:auto;align-items:center}
.wr-chip{display:flex;align-items:center;gap:7px;background:var(--panel2);border:1px solid var(--line);border-radius:999px;padding:7px 13px;font-size:12px}
.wr-chip b{font-family:'JetBrains Mono';font-weight:700}
.wr-chip.clock{border-color:rgba(255,176,32,.45);background:rgba(255,176,32,.08);color:#ffd98a}
.wr-chip.you{border-color:rgba(35,230,168,.5);background:rgba(35,230,168,.1);color:#9cffe0;animation:pulse 1.8s infinite}
.wr-iconbtn{background:var(--panel2);border:1px solid var(--line);color:var(--txt);border-radius:10px;padding:8px 10px;cursor:pointer;display:flex;align-items:center;gap:7px;font-size:12px;font-family:'Archivo'}
.wr-iconbtn:hover{border-color:#3a4252}
.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}

/* connect */
.wr-connect{padding:18px}
.wr-connect h2{font-size:15px;margin:0 0 4px;font-weight:700}
.wr-connect p{color:var(--muted);font-size:13px;margin:0 0 14px}
.wr-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.wr-input{background:#0c0f15;border:1px solid var(--line);border-radius:10px;color:var(--txt);padding:11px 13px;font-size:14px;font-family:'Archivo';min-width:200px;flex:1}
.wr-input:focus{outline:none;border-color:var(--live)}
.wr-btn{background:linear-gradient(180deg,#23e6a8,#11b483);color:#04231a;border:none;border-radius:10px;padding:11px 18px;font-weight:800;font-size:13px;cursor:pointer;font-family:'Archivo'}
.wr-btn:disabled{opacity:.5;cursor:default}
.wr-btn.ghost{background:var(--panel2);color:var(--txt);border:1px solid var(--line);font-weight:600}
.wr-or{color:var(--muted);font-size:12px;text-align:center;margin:14px 0;letter-spacing:.1em}
.wr-leagues{display:grid;gap:8px;margin-top:12px}
.wr-league{display:flex;align-items:center;justify-content:space-between;gap:10px;background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:12px 14px;cursor:pointer}
.wr-league:hover{border-color:var(--live)}
.wr-err{display:flex;gap:9px;align-items:flex-start;background:rgba(255,77,109,.08);border:1px solid rgba(255,77,109,.35);color:#ffb3c0;border-radius:10px;padding:11px 13px;font-size:13px;margin-top:12px}

/* grid */
.wr-grid{display:grid;grid-template-columns:1fr 360px;gap:14px}
@media(max-width:980px){.wr-grid{grid-template-columns:1fr}}

/* bpa */
.wr-bpa-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:14px 16px;border-bottom:1px solid var(--line)}
.wr-pills{display:flex;gap:6px;flex-wrap:wrap}
.wr-pill{background:var(--panel2);border:1px solid var(--line);color:var(--muted);border-radius:999px;padding:7px 13px;font-size:12px;font-weight:600;cursor:pointer;font-family:'Oswald';text-transform:uppercase;letter-spacing:.04em}
.wr-pill.active{color:#04231a;background:var(--txt);border-color:var(--txt)}
.wr-pill[data-pos="QB"].active{background:#ff5470;border-color:#ff5470;color:#2a0008}
.wr-pill[data-pos="RB"].active{background:#21d4a0;border-color:#21d4a0;color:#022017}
.wr-pill[data-pos="WR"].active{background:#4dabf7;border-color:#4dabf7;color:#021a2e}
.wr-pill[data-pos="TE"].active{background:#ffa94d;border-color:#ffa94d;color:#241200}
.wr-pill[data-pos="FAV"].active{background:#ffd54a;border-color:#ffd54a;color:#231a00}
.wr-search{position:relative;margin-left:auto}
.wr-search input{background:#0c0f15;border:1px solid var(--line);border-radius:9px;color:var(--txt);padding:8px 10px 8px 32px;font-size:13px;font-family:'Archivo';width:170px}
.wr-search input:focus{outline:none;border-color:var(--live)}
.wr-search svg{position:absolute;left:9px;top:50%;transform:translateY(-50%);color:var(--muted)}
.wr-toggle{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--muted);cursor:pointer;user-select:none}
.wr-list{max-height:74vh;overflow:auto}
.wr-tier{display:flex;align-items:center;gap:10px;padding:9px 16px;background:#0d1016;position:sticky;top:0;z-index:1;border-bottom:1px solid var(--line)}
.wr-tier .lbl{font-family:'Oswald';text-transform:uppercase;font-size:11px;letter-spacing:.12em;color:var(--muted)}
.wr-tier .ln{flex:1;height:1px;background:var(--line)}
.wr-pl{display:flex;align-items:center;gap:12px;padding:10px 16px;border-bottom:1px solid #1a1e27}
.wr-pl:hover{background:#161a23}
.wr-pl.drafted{opacity:.4}
.wr-pl.drafted .nm{text-decoration:line-through}
.wr-pl.mine{background:linear-gradient(90deg,rgba(35,230,168,.1),transparent 60%)}
.wr-rk{font-family:'JetBrains Mono';font-weight:700;font-size:14px;color:var(--muted);width:30px;text-align:right;flex:none}
.wr-starbtn{background:none;border:none;cursor:pointer;color:#3a4150;display:flex;flex:none;padding:2px}
.wr-starbtn.on{color:#ffd54a}
.wr-posb{flex:none;width:38px;text-align:center;font-family:'Oswald';font-weight:700;font-size:11px;color:#04121a;border-radius:6px;padding:3px 0}
.wr-nm{flex:1;min-width:0}
.wr-nm .nm{font-weight:700;font-size:15px;font-family:'Archivo';display:flex;align-items:center;gap:8px}
.wr-nm .meta{font-size:11px;color:var(--muted);font-family:'JetBrains Mono';margin-top:1px}
.wr-nm .note{font-size:11.5px;color:#a7b0c0;margin-top:3px;line-height:1.35}
.wr-prk{flex:none;font-family:'JetBrains Mono';font-size:12px;color:var(--muted);text-align:right}
.wr-takenby{font-size:10.5px;color:var(--hot);font-family:'JetBrains Mono';margin-top:2px}
.wr-empty{padding:40px 16px;text-align:center;color:var(--muted);font-size:13px}

/* sidebar */
.wr-side{display:flex;flex-direction:column;gap:14px}
.wr-sec{padding:14px 16px}
.wr-sec h3{font-family:'Oswald';text-transform:uppercase;letter-spacing:.1em;font-size:12px;color:var(--muted);margin:0 0 12px;display:flex;align-items:center;gap:8px}
.wr-clockbig{font-family:'Oswald';font-size:13px;letter-spacing:.04em;color:var(--muted)}
.wr-clockbig .big{display:block;font-size:30px;color:var(--txt);font-weight:700;margin-top:2px;text-transform:uppercase}
.wr-clockbig.you .big{color:var(--live)}
.wr-slot{display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid #1a1e27}
.wr-slot:last-child{border-bottom:none}
.wr-slot .tag{font-family:'Oswald';font-weight:700;font-size:11px;width:42px;color:var(--muted);flex:none;letter-spacing:.04em}
.wr-slot .fill{font-size:13px;font-weight:600}
.wr-slot .open{font-size:12px;color:#4a5263;font-style:italic}
.wr-counts{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
.wr-count{font-family:'JetBrains Mono';font-size:12px;border:1px solid var(--line);border-radius:8px;padding:5px 9px;display:flex;gap:6px;align-items:center}
.wr-feed{display:flex;flex-direction:column;gap:0}
.wr-feeditem{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #1a1e27;font-size:13px}
.wr-feeditem:last-child{border-bottom:none}
.wr-feeditem .pk{font-family:'JetBrains Mono';font-size:11px;color:var(--muted);width:42px;flex:none}
.wr-feeditem .who{margin-left:auto;font-size:10.5px;color:var(--muted);font-family:'JetBrains Mono';text-align:right;max-width:90px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wr-mini{font-size:11px;color:var(--muted);margin-top:8px;line-height:1.5}
.wr-footnote{font-size:11px;color:#5a6373;text-align:center;margin-top:16px;line-height:1.6}
.wr-footnote a{color:#7d8696}
.wr-srcline{margin-top:16px;font-size:11.5px;color:#6b7484;line-height:1.7}
.wr-srcline>span:first-child{color:#8a93a3;font-family:'Oswald';text-transform:uppercase;letter-spacing:.1em;margin-right:6px}
.wr-srcline em{color:#525b6b;font-style:normal;font-size:10.5px;margin-left:3px}
.wr-srcline a{color:#9aa3b3;text-decoration:none;border-bottom:1px dotted #444c5a}
.wr-sync{margin-top:16px;border:1px solid var(--line);border-radius:11px;padding:13px 14px;background:#0f131a}
.wr-sync-h{display:flex;align-items:center;justify-content:space-between;gap:10px}
.wr-sync-h>span:first-child{font-family:'Oswald';text-transform:uppercase;letter-spacing:.1em;font-size:12px;color:var(--txt)}
.wr-sync p{font-size:11.5px;color:var(--muted);line-height:1.55;margin:8px 0 10px}
.wr-syncpill{font-family:'JetBrains Mono';font-size:11px;padding:3px 9px;border-radius:20px;border:1px solid var(--line)}
.wr-syncpill.synced{color:#23e6a8;border-color:rgba(35,230,168,.4)}
.wr-syncpill.syncing{color:var(--clock);border-color:rgba(255,176,32,.4)}
.wr-syncpill.local{color:var(--muted)}
.wr-scoring{margin-top:16px;border:1px solid var(--line);border-radius:11px;padding:13px 14px;background:#0f131a}
.wr-scoring-h{font-family:'Oswald';text-transform:uppercase;letter-spacing:.1em;font-size:12px;color:var(--txt);margin-bottom:10px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.wr-scoring-h .hot-key{font-family:'Archivo';text-transform:none;letter-spacing:0;font-size:10.5px;color:var(--clock)}
.wr-scoring-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
@media(max-width:680px){.wr-scoring-grid{grid-template-columns:repeat(2,1fr)}}
.wr-scoring-col .grp{font-family:'Oswald';text-transform:uppercase;letter-spacing:.06em;font-size:10.5px;color:var(--muted);border-bottom:1px solid var(--line);padding-bottom:4px;margin-bottom:5px}
.wr-scoring-col .row{display:flex;justify-content:space-between;gap:8px;font-size:11.5px;padding:2px 0;color:#9aa3b3}
.wr-scoring-col .row.hot{color:var(--clock)}
.wr-scoring-col .row .v{color:var(--txt);font-size:11px}
.wr-scoring-col .row.hot .v{color:var(--clock)}

/* ---- view switcher + density ---- */
.wr-viewbar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:14px 0 0}
.wr-viewtabs{display:flex;gap:4px;background:var(--panel2);border:1px solid var(--line);border-radius:11px;padding:4px}
.wr-viewtabs button{background:none;border:none;color:var(--muted);font-family:'Oswald';text-transform:uppercase;letter-spacing:.06em;font-size:13px;font-weight:600;padding:7px 16px;border-radius:8px;cursor:pointer}
.wr-viewtabs button.active{background:linear-gradient(180deg,#222835,#191d26);color:var(--txt);box-shadow:0 1px 0 rgba(255,255,255,.04) inset}
.wr-viewtools{display:flex;gap:8px;flex-wrap:wrap}
.wr-seg{display:flex;border:1px solid var(--line);border-radius:9px;overflow:hidden}
.wr-seg button{background:var(--panel);border:none;color:var(--muted);font-size:12px;font-family:'Archivo';font-weight:600;padding:7px 12px;cursor:pointer}
.wr-seg button+button{border-left:1px solid var(--line)}
.wr-seg button.active{background:var(--panel2);color:var(--txt)}

/* ---- compact board rows ---- */
.wr-list.compact .wr-pl{padding:5px 14px;gap:9px}
.wr-list.compact .wr-rk{font-size:12.5px;width:26px}
.wr-list.compact .wr-posb{padding:2px 0;font-size:10px;width:34px}
.wr-list.compact .wr-nm .nm{font-size:13.5px}
.wr-list.compact .wr-nm .note{display:none}
.wr-list.compact .wr-starbtn{padding:0}

/* ---- rankings: overall dense table ---- */
.wr-rcount{margin-left:auto;font-family:'JetBrains Mono';font-size:12px;color:var(--muted)}
.wr-rtable{max-height:78vh;overflow:auto}
.wr-rhead,.wr-rrow2{display:grid;grid-template-columns:34px 24px 50px minmax(120px,1.5fr) 42px 42px 40px minmax(150px,2.3fr);align-items:center;gap:8px;padding:7px 16px}
.wr-rhead{position:sticky;top:0;z-index:1;background:#0d1016;border-bottom:1px solid var(--line);font-family:'Oswald';text-transform:uppercase;letter-spacing:.1em;font-size:10px;color:var(--muted)}
.wr-rrow2{border-bottom:1px solid #1a1e27}
.wr-rrow2:hover{background:#161a23}
.wr-rrow2.drafted{opacity:.42}
.wr-rrow2.drafted .c-nm{text-decoration:line-through}
.wr-rrow2.mine{background:linear-gradient(90deg,rgba(35,230,168,.1),transparent 60%)}
.wr-rrow2 .c-rk{color:var(--muted);font-size:13px;text-align:right}
.wr-rrow2 .c-pos .wr-posb{width:46px;font-size:10px;padding:2px 0}
.wr-rrow2 .c-nm{font-weight:700;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wr-rrow2 .c-nm .tk{color:var(--muted);font-weight:400;font-style:normal;font-size:11px}
.wr-rrow2 .c-tm,.wr-rrow2 .c-ag{font-size:12px;color:var(--muted)}
.wr-rrow2 .c-ti{font-size:12px;color:#7d8696}
.wr-rrow2 .c-no{font-size:11.5px;color:#a7b0c0;line-height:1.3}
.wr-rtable.compact .wr-rhead,.wr-rtable.compact .wr-rrow2{padding:3px 14px}
.wr-rtable.compact .wr-rrow2 .c-nm{font-size:13px}
.wr-rtable.compact .wr-rrow2 .c-no{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media(max-width:760px){
  .wr-rhead .c-no,.wr-rrow2 .c-no,.wr-rhead .c-ti,.wr-rrow2 .c-ti{display:none}
  .wr-rhead,.wr-rrow2{grid-template-columns:30px 22px 48px 1fr 40px 38px}
}

/* ---- rankings: separated by position ---- */
.wr-poscols{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;padding:14px 16px}
@media(max-width:980px){.wr-poscols{grid-template-columns:repeat(2,1fr)}}
@media(max-width:560px){.wr-poscols{grid-template-columns:1fr}}
.wr-poscol{border:1px solid var(--line);border-radius:11px;overflow:hidden;background:#0f131a}
.wr-poscol-h{display:flex;align-items:center;gap:8px;padding:9px 11px;border-bottom:2px solid;background:#0d1016}
.wr-poscol-h .wr-posb{width:34px;font-size:10px;padding:2px 0}
.wr-poscol-h .ttl{font-family:'Oswald';text-transform:uppercase;letter-spacing:.05em;font-size:12px;font-weight:600}
.wr-poscol-h .ct{margin-left:auto;font-family:'JetBrains Mono';font-size:11px;color:var(--muted)}
.wr-poscol-body{max-height:72vh;overflow:auto}
.wr-rrow{display:flex;align-items:center;gap:8px;padding:6px 11px;border-bottom:1px solid #1a1e27;font-size:13px}
.wr-rrow:hover{background:#161a23}
.wr-rrow.drafted{opacity:.42}.wr-rrow.drafted .nm{text-decoration:line-through}
.wr-rrow .pr{color:var(--muted);font-size:11px;width:30px;flex:none}
.wr-rrow .nm{flex:1;min-width:0;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wr-rrow .tm,.wr-rrow .ag{color:var(--muted);font-size:11px;flex:none}
.wr-rrow .ov{color:#5a6373;font-size:10.5px;flex:none;width:34px;text-align:right}
.wr-poscols.compact .wr-rrow{padding:3px 11px;font-size:12px}

/* ---- rank editing ---- */
.wr-editbtn{background:var(--panel);border:1px solid var(--line);color:var(--muted);font-family:'Archivo';font-weight:600;font-size:12px;padding:7px 14px;border-radius:9px;cursor:pointer}
.wr-editbtn.on{background:linear-gradient(180deg,#1d3b30,#16271f);border-color:rgba(35,230,168,.5);color:var(--live)}
.wr-editbtn.reset{color:var(--clock);border-color:rgba(255,176,32,.35)}
.wr-rrow2.edited .c-rk{color:var(--live)}
.ed-dot{display:inline-block;width:5px;height:5px;border-radius:50%;background:var(--live);margin-left:4px;vertical-align:middle}
.wr-rtable.editing .wr-rrow2{border-bottom:1px solid #20262f}
.wr-edit{display:flex;align-items:center;gap:5px}
.wr-edit .eb{width:24px;height:24px;display:flex;align-items:center;justify-content:center;background:var(--panel2);border:1px solid var(--line);border-radius:6px;color:var(--txt);font-size:11px;cursor:pointer;padding:0;flex:none}
.wr-edit .eb:hover{border-color:var(--live);color:var(--live)}
.wr-edit .eb.reset:hover{border-color:var(--clock);color:var(--clock)}
.wr-edit .wr-rkin{width:52px;background:#0c0f15;border:1px solid var(--line);border-radius:6px;color:var(--txt);font-size:12px;padding:4px 6px;text-align:center}
.wr-edit .wr-rkin:focus{outline:none;border-color:var(--live)}
.wr-edits{border:1px solid var(--line);border-radius:11px;background:var(--panel2);margin-bottom:12px;overflow:hidden}
.wr-edits-h{display:flex;align-items:center;gap:9px;padding:9px 13px;border-bottom:1px solid var(--line);background:linear-gradient(180deg,#1a1f29,#141821)}
.wr-edits-h .t{font-family:'Oswald';text-transform:uppercase;letter-spacing:.07em;font-size:13px;font-weight:600;color:var(--txt)}
.wr-edits-h .ct{font-family:'JetBrains Mono';font-size:11px;color:var(--live);background:rgba(35,230,168,.12);border:1px solid rgba(35,230,168,.3);border-radius:20px;padding:1px 9px}
.wr-edits-h .wr-editbtn{margin-left:auto;padding:5px 11px}
.wr-edits-empty{padding:13px;color:var(--muted);font-size:12.5px;line-height:1.5}
.wr-edits-empty b{color:var(--txt)}
.wr-edits-list{max-height:210px;overflow:auto}
.wr-edits-row{display:flex;align-items:center;gap:10px;padding:7px 13px;border-bottom:1px solid #1b2029}
.wr-edits-row:last-child{border-bottom:none}
.wr-edits-row .nm{font-weight:600;font-size:13px}
.wr-edits-row .tm{color:var(--muted);font-size:11px}
.wr-edits-row .mv{margin-left:auto;font-size:12px;color:var(--txt)}
.wr-edits-row .mv i{color:var(--live);font-style:normal;padding:0 3px}
.wr-edits-row .eb.reset{width:24px;height:24px;display:flex;align-items:center;justify-content:center;background:var(--panel);border:1px solid rgba(255,176,32,.35);border-radius:6px;color:var(--clock);font-size:11px;cursor:pointer;padding:0;flex:none}
.wr-tabct{font-family:'JetBrains Mono';font-size:10px;opacity:.8;margin-left:5px}
`;

/* ----------------------------- component ----------------------------- */
export default function DraftWarRoom() {
  // connection
  const [phase, setPhase] = useState("idle"); // idle | leagues | connected
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [username, setUsername] = useState("");
  const [draftIdInput, setDraftIdInput] = useState("");
  const [season] = useState("2026");
  const [leagues, setLeagues] = useState([]);
  const [myUserId, setMyUserId] = useState(null);

  // live data
  const [draftMeta, setDraftMeta] = useState(null);
  const [picks, setPicks] = useState([]);
  const [usersMap, setUsersMap] = useState({}); // user_id -> display
  const [lastUpdated, setLastUpdated] = useState(null);
  const [polling, setPolling] = useState(false);
  const [softErr, setSoftErr] = useState(false);

  // ui
  const [favorites, setFavorites] = useState([]);
  const [posFilter, setPosFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [hideDrafted, setHideDrafted] = useState(true);
  const [pollSeconds, setPollSeconds] = useState(8);
  const [showConnect, setShowConnect] = useState(false);
  const [view, setView] = useState("board");       // board | rankings
  const [density, setDensity] = useState("compact"); // comfortable | compact
  const [rankMode, setRankMode] = useState("overall");   // overall | position
  const [rankOverrides, setRankOverrides] = useState({}); // { playerKey: effRank } — personal edits over the default board
  const [editRanks, setEditRanks] = useState(false);

  // cross-device sync
  const [syncCode, setSyncCode] = useState("");          // optional private code; blank => keyed by league
  const [syncStatus, setSyncStatus] = useState("local"); // local | syncing | synced | error
  const syncReady = useRef(false);                       // guards against pushing before first load
  const pushTimer = useRef(null);

  const pollRef = useRef(null);
  const draftIdRef = useRef(null);

  /* ---- cross-device sync helpers ---- */
  function syncKey(code) {
    const c = (code != null ? code : syncCode).trim();
    if (c && /^[A-Za-z0-9_-]{3,80}$/.test(c)) return c;       // private code
    return "lg-" + (draftMeta?.league_id || PRESET_LEAGUE);   // default: keyed to the league
  }

  // Pull state from the server for `key`. If the server is empty, seed it from
  // what we have locally (so existing local stars survive the first sync).
  async function hydrate(key, localFav, localCfg, localOverrides) {
    const r = await remote.get(key);
    if (r === undefined) { setSyncStatus("local"); return; }   // unreachable -> stay local
    if (r && typeof r === "object") {
      if (Array.isArray(r.favorites)) { setFavorites(r.favorites); store.set("ffwr:favorites", r.favorites); }
      if (r.username) { setUsername(r.username); }
      if (r.rankOverrides && typeof r.rankOverrides === "object") { setRankOverrides(r.rankOverrides); store.set("ffwr:rankoverrides", r.rankOverrides); }
      setSyncStatus("synced");
    } else {
      // server empty -> seed it with whatever we loaded locally
      const seed = { favorites: localFav || [], username: localCfg?.username || "", rankOverrides: localOverrides || {}, draftId: localCfg?.draftId || draftIdRef.current || null, savedAt: Date.now() };
      const ok = await remote.set(key, seed);
      setSyncStatus(ok ? "synced" : "local");
    }
  }

  /* ---- load persisted state + auto-reconnect + sync ---- */
  useEffect(() => {
    (async () => {
      const fav = await store.get("ffwr:favorites");
      if (Array.isArray(fav)) setFavorites(fav);
      const cfg = await store.get("ffwr:config");
      if (cfg?.username) setUsername(cfg.username);
      const code = await store.get("ffwr:synccode");
      if (typeof code === "string") setSyncCode(code);
      const ro = await store.get("ffwr:rankoverrides");
      if (ro && typeof ro === "object") setRankOverrides(ro);

      if (cfg?.draftId) { draftIdRef.current = cfg.draftId; connectDraft(cfg.draftId, cfg.username); }
      else { connectLeague(PRESET_LEAGUE); } // first open → connect Austin's league directly

      await hydrate(syncKey(code || ""), fav, cfg, ro);
      syncReady.current = true;               // only push after the initial pull/seed
    })();
    // eslint-disable-next-line
  }, []);

  const toggleFav = useCallback((key) => {
    setFavorites((prev) => {
      const next = prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key];
      store.set("ffwr:favorites", next);
      return next;
    });
  }, []);

  // Effective board = default board with the user's personal rank overrides applied,
  // then re-numbered. Tier is inherited from the default board at the new position.
  const RANKINGS = useMemo(() => {
    const eff = (p) => (rankOverrides[p.key] != null ? rankOverrides[p.key] : p.defRank);
    const ordered = [...BASE_RANKINGS].sort((a, b) => eff(a) - eff(b) || a.defRank - b.defRank);
    const posCount = {};
    return ordered.map((p, i) => {
      posCount[p.pos] = (posCount[p.pos] || 0) + 1;
      return { ...p, rank: i + 1, tier: DEFAULT_TIER_AT_RANK[i], posRank: posCount[p.pos], edited: rankOverrides[p.key] != null };
    });
  }, [rankOverrides]);

  const overrideCount = Object.keys(rankOverrides).length;
  function saveOverrides(next) { setRankOverrides(next); store.set("ffwr:rankoverrides", next); }
  function effRankOf(p) { return rankOverrides[p.key] != null ? rankOverrides[p.key] : p.defRank; }
  function moveRank(p, dir) {
    const i = RANKINGS.findIndex((x) => x.key === p.key);
    const j = dir < 0 ? i - 1 : i + 1;
    if (j < 0 || j >= RANKINGS.length) return;
    const neighbor = RANKINGS[j];
    const target = effRankOf(neighbor) + (dir < 0 ? -0.5 : 0.5);
    saveOverrides({ ...rankOverrides, [p.key]: target });
  }
  function setCustomRank(p, n) {
    const v = Math.max(1, Math.min(BASE_RANKINGS.length, Math.round(Number(n) || 0)));
    if (!v) return;
    saveOverrides({ ...rankOverrides, [p.key]: v - 0.5 }); // land just above the current #v
  }
  function resetRank(p) { const n = { ...rankOverrides }; delete n[p.key]; saveOverrides(n); }
  function resetAllRanks() { saveOverrides({}); }

  // Debounced push of state to the server whenever it changes.
  useEffect(() => {
    if (!syncReady.current) return;
    if (pushTimer.current) clearTimeout(pushTimer.current);
    pushTimer.current = setTimeout(async () => {
      setSyncStatus("syncing");
      const ok = await remote.set(syncKey(), {
        favorites, username, rankOverrides, draftId: draftIdRef.current || null, savedAt: Date.now(),
      });
      setSyncStatus(ok ? "synced" : "local");
    }, 600);
    return () => pushTimer.current && clearTimeout(pushTimer.current);
    // eslint-disable-next-line
  }, [favorites, username, rankOverrides, phase, syncCode]);

  // Changing the sync code: persist it, then re-pull/seed for the new key.
  async function changeSyncCode(v) {
    const clean = (v || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80);
    setSyncCode(clean);
    store.set("ffwr:synccode", clean);
    syncReady.current = false;
    await hydrate(syncKey(clean), favorites, { username, draftId: draftIdRef.current }, rankOverrides);
    syncReady.current = true;
  }

  /* ---- connect flows ---- */
  async function findLeagues() {
    setErr(""); setBusy(true);
    try {
      const u = await jget(`${SLEEPER}/user/${encodeURIComponent(username.trim())}`);
      if (!u?.user_id) throw new Error("no-user");
      setMyUserId(u.user_id);
      const lgs = await jget(`${SLEEPER}/user/${u.user_id}/leagues/nfl/${season}`);
      if (!lgs?.length) { setErr(`No ${season} NFL leagues found for "${username}".`); setBusy(false); return; }
      setLeagues(lgs); setPhase("leagues");
    } catch (e) {
      setErr(e.message === "no-user"
        ? `Couldn't find Sleeper user "${username}". Check the spelling.`
        : "Couldn't reach Sleeper. Check the username and your connection.");
    }
    setBusy(false);
  }

  async function pickLeague(lg) {
    setErr(""); setBusy(true);
    try {
      const drafts = await jget(`${SLEEPER}/league/${lg.league_id}/drafts`);
      if (!drafts?.length) { setErr("That league has no draft yet."); setBusy(false); return; }
      // prefer an in-progress / upcoming draft, else most recent
      const active = drafts.find((d) => d.status === "drafting")
        || drafts.find((d) => d.status === "pre_draft") || drafts[0];
      await connectDraft(active.draft_id, username);
    } catch (e) { setErr("Couldn't load that league's draft."); }
    setBusy(false);
  }

  async function connectDraft(draftId, uname) {
    setErr(""); setBusy(true);
    try {
      const meta = await jget(`${SLEEPER}/draft/${draftId}`);
      if (!meta?.draft_id) throw new Error("bad-draft");
      draftIdRef.current = meta.draft_id;
      setDraftMeta(meta);

      // resolve users for owner labels + my id
      let umap = {};
      if (meta.league_id) {
        try {
          const lu = await jget(`${SLEEPER}/league/${meta.league_id}/users`);
          (lu || []).forEach((x) => { umap[x.user_id] = x.metadata?.team_name || x.display_name || "Team"; });
        } catch { /* ignore */ }
      }
      setUsersMap(umap);

      if (uname && !myUserId) {
        try { const u = await jget(`${SLEEPER}/user/${encodeURIComponent(uname.trim())}`); if (u?.user_id) setMyUserId(u.user_id); } catch { /* ignore */ }
      }

      const pk = await jget(`${SLEEPER}/draft/${draftId}/picks`);
      setPicks(pk || []);
      setLastUpdated(Date.now());
      setPhase("connected"); setShowConnect(false);
      store.set("ffwr:config", { username: uname || username, draftId });
    } catch (e) {
      setErr("Couldn't connect to that draft. Double-check the draft ID/URL.");
    }
    setBusy(false);
  }

  async function connectLeague(leagueId, uname) {
    setErr(""); setBusy(true);
    try {
      const drafts = await jget(`${SLEEPER}/league/${leagueId}/drafts`);
      if (!drafts?.length) {
        setErr("That league has no draft yet — paste the draft link once the commissioner sets it up.");
        setBusy(false); return;
      }
      const active = drafts.find((d) => d.status === "drafting")
        || drafts.find((d) => d.status === "pre_draft") || drafts[0];
      await connectDraft(active.draft_id, uname || username);
    } catch (e) {
      setErr("Couldn't load that league. Double-check the league ID / URL and your connection.");
      setBusy(false);
    }
  }

  function connectViaInput() {
    const v = (draftIdInput || "").trim();
    const lg = v.match(/leagues?\/(\d{6,})/i);
    const dr = v.match(/draft\/[a-z]*\/?(\d{6,})/i);
    if (lg) return connectLeague(lg[1], username);
    if (dr) return connectDraft(dr[1], username);
    const bare = v.match(/(\d{6,})/);
    if (!bare) { setErr("Paste a Sleeper league or draft link (or its numeric ID)."); return; }
    // bare number: try as a league first, fall back to treating it as a draft id
    (async () => {
      setBusy(true);
      try {
        const drafts = await jget(`${SLEEPER}/league/${bare[1]}/drafts`);
        if (Array.isArray(drafts) && drafts.length) {
          const active = drafts.find((d) => d.status === "drafting")
            || drafts.find((d) => d.status === "pre_draft") || drafts[0];
          return connectDraft(active.draft_id, username);
        }
      } catch { /* not a league — fall through to draft */ }
      connectDraft(bare[1], username);
    })();
  }

  /* ---- polling ---- */
  const refresh = useCallback(async () => {
    if (!draftIdRef.current) return;
    try {
      const pk = await jget(`${SLEEPER}/draft/${draftIdRef.current}/picks`);
      setPicks(pk || []); setLastUpdated(Date.now()); setSoftErr(false);
      // refresh meta occasionally to catch status -> complete
      const meta = await jget(`${SLEEPER}/draft/${draftIdRef.current}`);
      if (meta?.draft_id) setDraftMeta(meta);
    } catch { setSoftErr(true); }
  }, []);

  useEffect(() => {
    if (phase !== "connected") return;
    const complete = draftMeta?.status === "complete";
    setPolling(!complete);
    if (complete) return;
    pollRef.current = setInterval(refresh, Math.max(4, pollSeconds) * 1000);
    return () => clearInterval(pollRef.current);
  }, [phase, pollSeconds, draftMeta?.status, refresh]);

  /* ---- derived ---- */
  const draftedKeys = useMemo(() => {
    const m = new Map();
    picks.forEach((p) => {
      const md = p.metadata || {};
      const nm = `${md.first_name || ""} ${md.last_name || ""}`.trim();
      if (!nm) return;
      m.set(keyOf(nm, md.position), { pick: p, owner: usersMap[p.picked_by] || `Team ${p.roster_id || "?"}` });
    });
    return m;
  }, [picks, usersMap]);

  const filtered = useMemo(() => {
    const q = normName(query);
    return RANKINGS.filter((p) => {
      if (posFilter === "FAV" && !favorites.includes(p.key)) return false;
      if (posFilter !== "ALL" && posFilter !== "FAV" && p.pos !== posFilter) return false;
      if (q && !normName(p.name).includes(q)) return false;
      if (hideDrafted && draftedKeys.has(p.key)) return false;
      return true;
    });
  }, [posFilter, query, hideDrafted, draftedKeys, favorites]);

  const teams = draftMeta?.settings?.teams || 0;
  const rounds = draftMeta?.settings?.rounds || 0;
  const isSnake = (draftMeta?.type || "snake") === "snake";

  const clock = useMemo(() => {
    if (!teams || draftMeta?.status === "complete") return null;
    const next = picks.length + 1;
    if (rounds && next > teams * rounds) return null;
    const round = Math.ceil(next / teams);
    const col = (next - 1) % teams;
    const slot = isSnake && round % 2 === 0 ? teams - col : col + 1;
    // invert draft_order (user_id -> slot)
    const order = draftMeta?.draft_order || {};
    const slotToUser = {};
    Object.entries(order).forEach(([uid, s]) => { slotToUser[s] = uid; });
    const onClockUid = slotToUser[slot];
    const onClock = usersMap[onClockUid] || (onClockUid ? "Team" : `Slot ${slot}`);

    // picks until my next turn
    let tillMine = null;
    const mySlot = myUserId ? order[myUserId] : null;
    if (mySlot) {
      for (let k = 0; k < teams * 2 + 1; k++) {
        const pn = next + k;
        const rr = Math.ceil(pn / teams);
        const cc = (pn - 1) % teams;
        const sl = isSnake && rr % 2 === 0 ? teams - cc : cc + 1;
        if (sl === mySlot) { tillMine = k; break; }
      }
    }
    return { next, round, slot, onClock, onClockUid, tillMine };
  }, [picks.length, teams, rounds, isSnake, draftMeta, usersMap, myUserId]);

  const myPicks = useMemo(
    () => picks.filter((p) => myUserId && p.picked_by === myUserId)
      .sort((a, b) => (a.pick_no || 0) - (b.pick_no || 0)),
    [picks, myUserId]
  );

  const myCounts = useMemo(() => {
    const c = { QB: 0, RB: 0, WR: 0, TE: 0 };
    myPicks.forEach((p) => { const pos = (p.metadata?.position || "").toUpperCase(); if (c[pos] != null) c[pos]++; });
    return c;
  }, [myPicks]);

  // greedy fill of the QB RB RB WR WR TE FLX FLX SFLX lineup
  const lineup = useMemo(() => {
    const slots = [
      { tag: "QB", take: ["QB"] }, { tag: "RB", take: ["RB"] }, { tag: "RB", take: ["RB"] },
      { tag: "WR", take: ["WR"] }, { tag: "WR", take: ["WR"] }, { tag: "TE", take: ["TE"] },
      { tag: "FLX", take: ["RB", "WR", "TE"] }, { tag: "FLX", take: ["RB", "WR", "TE"] },
      { tag: "SFLX", take: ["QB", "RB", "WR", "TE"] },
    ];
    const pool = myPicks.map((p) => ({
      name: `${p.metadata?.first_name || ""} ${p.metadata?.last_name || ""}`.trim(),
      pos: (p.metadata?.position || "").toUpperCase(), used: false,
    }));
    const filled = slots.map((s) => {
      const cand = pool.find((pl) => !pl.used && s.take.includes(pl.pos));
      if (cand) { cand.used = true; return { ...s, player: cand }; }
      return { ...s, player: null };
    });
    const bench = pool.filter((p) => !p.used);
    return { filled, bench };
  }, [myPicks]);

  const recent = useMemo(
    () => [...picks].sort((a, b) => (b.pick_no || 0) - (a.pick_no || 0)).slice(0, 14),
    [picks]
  );

  const fmtClock = lastUpdated ? new Date(lastUpdated).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "—";
  const itsMe = clock && clock.tillMine === 0;

  /* render tier-grouped list */
  function renderList() {
    if (!filtered.length)
      return <div className="wr-empty">No available players match this filter. {hideDrafted ? "Try turning off “hide drafted.”" : ""}</div>;
    const out = []; let curTier = null;
    filtered.forEach((p) => {
      if (p.tier !== curTier) {
        curTier = p.tier;
        out.push(
          <div className="wr-tier" key={`t${p.tier}`}>
            <span className="lbl">{TIER_LABELS[p.tier]}</span><span className="ln" />
          </div>
        );
      }
      const taken = draftedKeys.get(p.key);
      const mine = taken && taken.pick.picked_by === myUserId;
      out.push(
        <div className={`wr-pl${taken ? " drafted" : ""}${mine ? " mine" : ""}`} key={p.key}>
          <span className="wr-rk">{p.rank}</span>
          <button className={`wr-starbtn${favorites.includes(p.key) ? " on" : ""}`}
            onClick={() => toggleFav(p.key)} title="Highlight this player" aria-label="highlight">
            <Star size={16} fill={favorites.includes(p.key) ? "#ffd54a" : "none"} />
          </button>
          <span className="wr-posb" style={{ background: posColor(p.pos) }}>{p.pos}</span>
          <div className="wr-nm">
            <div className="nm">{p.name}</div>
            <div className="meta">{p.team} · {p.age} y/o · {p.pos}{p.posRank}</div>
            {p.note && !taken && <div className="note">{p.note}</div>}
            {taken && <div className="wr-takenby">DRAFTED · {taken.owner} (#{taken.pick.pick_no})</div>}
          </div>
        </div>
      );
    });
    return out;
  }

  /* render full rankings reference (overall table or separated by position) */
  function renderRankings(list, allowEdit) {
    const editing = allowEdit && editRanks;
    const q = query.trim().toLowerCase();
    const rows = list.filter((p) => !q || p.name.toLowerCase().includes(q) || p.team.toLowerCase().includes(q));
    const starBtn = (p, sz) => (
      <button className={`wr-starbtn${favorites.includes(p.key) ? " on" : ""}`}
        onClick={() => toggleFav(p.key)} title="Highlight this player" aria-label="highlight">
        <Star size={sz} fill={favorites.includes(p.key) ? "#ffd54a" : "none"} />
      </button>
    );

    if (rankMode === "position") {
      return (
        <div className={`wr-poscols${density === "compact" ? " compact" : ""}`}>
          {["QB", "RB", "WR", "TE"].map((g) => {
            const list = rows.filter((p) => p.pos === g);
            return (
              <div className="wr-poscol" key={g}>
                <div className="wr-poscol-h" style={{ borderColor: posColor(g) }}>
                  <span className="wr-posb" style={{ background: posColor(g) }}>{g}</span>
                  <span className="ttl">{POS_FULL[g]}</span>
                  <span className="ct">{list.length}</span>
                </div>
                <div className="wr-poscol-body">
                  {list.map((p) => {
                    const taken = draftedKeys.get(p.key);
                    return (
                      <div className={`wr-rrow${taken ? " drafted" : ""}`} key={p.key}>
                        <span className="pr wr-mono">{p.pos}{p.posRank}</span>
                        {starBtn(p, 13)}
                        <span className="nm">{p.name}</span>
                        <span className="tm wr-mono">{p.team}</span>
                        <span className="ag wr-mono">{p.age}</span>
                        <span className="ov wr-mono" title="overall rank">#{p.rank}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    return (
      <div className={`wr-rtable${density === "compact" ? " compact" : ""}${editing ? " editing" : ""}`}>
        <div className="wr-rhead">
          <span className="c-rk">#</span><span className="c-st" /><span className="c-pos">Pos</span>
          <span className="c-nm">Player</span><span className="c-tm">Tm</span><span className="c-ag">Age</span>
          <span className="c-ti">Tier</span><span className="c-no">{editing ? "Set rank · move · reset" : "Note"}</span>
        </div>
        <div className="wr-rbody">
          {rows.map((p) => {
            const taken = draftedKeys.get(p.key);
            const mine = taken && taken.pick.picked_by === myUserId;
            return (
              <div className={`wr-rrow2${taken ? " drafted" : ""}${mine ? " mine" : ""}${p.edited ? " edited" : ""}`} key={p.key}>
                <span className="c-rk wr-mono">{p.rank}{p.edited && <i className="ed-dot" title="custom rank" />}</span>
                {starBtn(p, 13)}
                <span className="c-pos"><span className="wr-posb" style={{ background: posColor(p.pos) }}>{p.pos}{p.posRank}</span></span>
                <span className="c-nm">{p.name}{taken && <em className="tk"> · {taken.owner}</em>}</span>
                <span className="c-tm wr-mono">{p.team}</span>
                <span className="c-ag wr-mono">{p.age}</span>
                <span className="c-ti wr-mono">T{p.tier}</span>
                {editing ? (
                  <span className="c-no wr-edit">
                    <button className="eb" title="Move up" onClick={() => moveRank(p, -1)}>▲</button>
                    <button className="eb" title="Move down" onClick={() => moveRank(p, 1)}>▼</button>
                    <input className="wr-rkin wr-mono" type="number" min="1" max={BASE_RANKINGS.length}
                      defaultValue={p.rank} key={p.key + "-" + p.rank} title="Type a rank, press Enter"
                      onKeyDown={(e) => { if (e.key === "Enter") { setCustomRank(p, e.currentTarget.value); e.currentTarget.blur(); } }}
                      onBlur={(e) => { const v = e.currentTarget.value; if (v && Math.round(+v) !== p.rank) setCustomRank(p, v); }} />
                    {p.edited && <button className="eb reset" title="Reset to default" onClick={() => resetRank(p)}>↺</button>}
                  </span>
                ) : (
                  <span className="c-no">{p.note}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // "Your edits" — only the players you've moved off the default board, shown as default → custom.
  function renderEditsPanel() {
    const edits = RANKINGS.filter((p) => p.edited).sort((a, b) => a.rank - b.rank);
    return (
      <div className="wr-edits">
        <div className="wr-edits-h">
          <span className="t">Your edits</span>
          <span className="ct">{edits.length}</span>
          {edits.length > 0 && (
            <button className="wr-editbtn reset" onClick={resetAllRanks} title="Remove all your custom ranks">Reset all</button>
          )}
        </div>
        {edits.length === 0 ? (
          <div className="wr-edits-empty">
            No custom ranks yet. Turn on <b>Edit ranks</b> and use ▲▼ or type a number on any row — your changes collect here, while <b>Default Ranks</b> stays untouched.
          </div>
        ) : (
          <div className="wr-edits-list">
            {edits.map((p) => (
              <div className="wr-edits-row" key={p.key}>
                <span className="c-pos"><span className="wr-posb" style={{ background: posColor(p.pos) }}>{p.pos}{p.posRank}</span></span>
                <span className="nm">{p.name}</span>
                <span className="tm wr-mono">{p.team}</span>
                <span className="mv wr-mono">#{p.defRank} <i>→</i> #{p.rank}</span>
                <button className="eb reset" title="Reset to default" onClick={() => resetRank(p)}>↺</button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="wr-root">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="wr-wrap">

        {/* ===== header ===== */}
        <div className="wr-card wr-soft wr-top">
          <div className="wr-logo">
            <span className={`wr-dot ${polling && !softErr ? "live" : ""}`} />
            <div>
              <h1 className="wr-disp">Draft War Room</h1>
              <div className="sub">SUPERFLEX · 6-PT PASS TD · FULL PPR · TE-PREMIUM</div>
            </div>
          </div>

          {phase === "connected" && (
            <div className="wr-chips">
              {clock ? (
                <>
                  <span className="wr-chip"><Trophy size={13} /> Rd <b>{clock.round}</b>/{rounds || "?"}</span>
                  <span className="wr-chip">Pick <b>{clock.next}</b></span>
                  <span className="wr-chip clock"><Clock size={13} /> {clock.onClock}</span>
                  {clock.tillMine != null && (
                    <span className={`wr-chip ${itsMe ? "you" : ""}`}>
                      {itsMe ? "★ YOU'RE UP" : <>You in <b style={{ marginLeft: 4 }}>{clock.tillMine}</b></>}
                    </span>
                  )}
                </>
              ) : (
                <span className="wr-chip"><CheckCircle2 size={13} /> {draftMeta?.status === "complete" ? "Draft complete" : "Pre-draft"}</span>
              )}
              <span className="wr-chip">{softErr ? <WifiOff size={13} color="#ff8da0" /> : <Wifi size={13} color="#23e6a8" />} {fmtClock}</span>
              <button className="wr-iconbtn" onClick={refresh}><RefreshCw size={14} className={busy ? "spin" : ""} /></button>
              <button className="wr-iconbtn" onClick={() => setShowConnect((s) => !s)}><Settings2 size={14} /></button>
            </div>
          )}
        </div>

        {/* ===== connect ===== */}
        {(phase !== "connected" || showConnect) && (
          <div className="wr-card wr-soft wr-connect" style={{ marginBottom: 14 }}>
            <h2>{phase === "connected" ? "Switch / reconnect draft" : "Connect your Sleeper league"}</h2>
            <p>Your league is wired in and connects automatically. To track <b>your</b> roster and the “you’re on the clock” countdown, enter your Sleeper username. You can also paste any league or draft link to switch.</p>

            {phase !== "leagues" && (
              <>
                <div className="wr-row">
                  <input className="wr-input" placeholder="Your Sleeper username (for roster tracking)"
                    value={username} onChange={(e) => setUsername(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && username.trim() && findLeagues()} />
                  <button className="wr-btn" disabled={busy || !username.trim()} onClick={findLeagues}>
                    {busy ? "Searching…" : "Find my leagues"}
                  </button>
                </div>
                <div className="wr-or">— OR PASTE A LEAGUE / DRAFT LINK —</div>
                <div className="wr-row">
                  <input className="wr-input" placeholder="sleeper.com/leagues/… or sleeper.com/draft/…"
                    value={draftIdInput} onChange={(e) => setDraftIdInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && connectViaInput()} />
                  <button className="wr-btn ghost" disabled={busy} onClick={connectViaInput}>Connect</button>
                </div>
              </>
            )}

            {phase === "leagues" && (
              <div className="wr-leagues">
                <div className="wr-or" style={{ margin: "0 0 4px" }}>SELECT YOUR LEAGUE</div>
                {leagues.map((lg) => (
                  <div className="wr-league" key={lg.league_id} onClick={() => pickLeague(lg)}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{lg.name}</div>
                      <div className="wr-mono" style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>
                        {lg.total_rosters} teams · {lg.settings?.type === 2 ? "Dynasty" : lg.settings?.type === 1 ? "Keeper" : "Redraft"} · {lg.status}
                      </div>
                    </div>
                    <ChevronRight size={18} color="var(--muted)" />
                  </div>
                ))}
                <button className="wr-iconbtn" style={{ justifyContent: "center", marginTop: 4 }}
                  onClick={() => { setPhase("idle"); setLeagues([]); }}>← Back</button>
              </div>
            )}

            <div className="wr-sync">
              <div className="wr-sync-h">
                <span>Cross-device sync</span>
                <span className={`wr-syncpill ${syncStatus}`}>
                  {syncStatus === "synced" ? "● synced" : syncStatus === "syncing" ? "● saving…" : "● local only"}
                </span>
              </div>
              <p>Highlights and settings save to the cloud so they follow you across devices during the draft. Leave the code blank to sync across your own devices automatically; set a private code if other people use this same URL and you want your board kept separate.</p>
              <div className="wr-row">
                <input className="wr-input" placeholder="Optional private sync code (blank = synced by league)"
                  value={syncCode} onChange={(e) => changeSyncCode(e.target.value)} />
              </div>
              <div className="wr-mini">“Local only” just means the cloud store isn’t reachable yet (e.g. opened as a local file) — it works once deployed to Netlify.</div>
            </div>

            <div className="wr-srcline">
              <span>Ranking priority</span>
              {SOURCES.map((s, i) => (
                <span key={s.name}>
                  {s.url ? <a href={s.url} target="_blank" rel="noreferrer">{s.name}</a> : s.name}
                  <em>({s.note})</em>{i < SOURCES.length - 1 ? "  ·  " : ""}
                </span>
              ))}
            </div>

            <div className="wr-scoring">
              <div className="wr-scoring-h">League scoring <span className="hot-key">● = non-standard, factored into the board</span></div>
              <div className="wr-scoring-grid">
                {SCORING.map((g) => (
                  <div className="wr-scoring-col" key={g.grp}>
                    <div className="grp">{g.grp}</div>
                    {g.items.map((it) => (
                      <div className={`row${it.hot ? " hot" : ""}`} key={it.k}>
                        <span className="k">{it.hot ? "● " : ""}{it.k}</span>
                        <span className="v wr-mono">{it.v}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
              <div className="wr-mini">Board is tuned for these: 6-pt passing TDs push QBs up another tier, full PPR + the TE bonus reward target volume, and the big-game bonuses favor high-ceiling players. Starters are QB/RB/RB/WR/WR/TE/FLX/FLX/SFLX — no K or DEF, so the board covers skill positions only.</div>
            </div>

            {err && <div className="wr-err"><AlertTriangle size={16} /> <span>{err}</span></div>}
          </div>
        )}

        {/* ===== main ===== */}
        {phase === "connected" && (
          <>
            <div className="wr-viewbar">
              <div className="wr-viewtabs">
                <button className={view === "board" ? "active" : ""} onClick={() => setView("board")}>Draft Board</button>
                <button className={view === "rankings" ? "active" : ""} onClick={() => setView("rankings")}>Default Ranks</button>
                <button className={view === "myboard" ? "active" : ""} onClick={() => setView("myboard")}>
                  My Board{overrideCount > 0 ? <span className="wr-tabct">{overrideCount}</span> : null}
                </button>
              </div>
              <div className="wr-viewtools">
                {(view === "rankings" || view === "myboard") && (
                  <div className="wr-seg">
                    <button className={rankMode === "overall" ? "active" : ""} onClick={() => setRankMode("overall")}>Overall</button>
                    <button className={rankMode === "position" ? "active" : ""} onClick={() => setRankMode("position")}>By position</button>
                  </div>
                )}
                {view === "myboard" && rankMode === "overall" && (
                  <>
                    <button className={`wr-editbtn${editRanks ? " on" : ""}`} onClick={() => setEditRanks((e) => !e)}>
                      {editRanks ? "Done editing" : "Edit ranks"}
                    </button>
                    {overrideCount > 0 && (
                      <button className="wr-editbtn reset" onClick={resetAllRanks} title="Remove all your custom ranks">
                        Reset all ({overrideCount})
                      </button>
                    )}
                  </>
                )}
                <div className="wr-seg">
                  <button className={density === "comfortable" ? "active" : ""} onClick={() => setDensity("comfortable")}>Comfortable</button>
                  <button className={density === "compact" ? "active" : ""} onClick={() => setDensity("compact")}>Compact</button>
                </div>
              </div>
            </div>

            {(view === "rankings" || view === "myboard") ? (
              <div className="wr-card wr-soft" style={{ marginTop: 14 }}>
                {view === "myboard" && renderEditsPanel()}
                <div className="wr-bpa-head">
                  <div className="wr-search">
                    <Search size={14} />
                    <input placeholder="Search player" value={query} onChange={(e) => setQuery(e.target.value)} />
                  </div>
                  <span className="wr-rcount">
                    {view === "myboard" ? "my board · " : "default · "}
                    {rankMode === "position" ? "by position · " : ""}
                    {(view === "myboard" ? RANKINGS.length : BASE_RANKINGS.length)} ranked
                    {view === "myboard" && overrideCount > 0 ? ` · ${overrideCount} custom` : ""}
                    {view === "myboard" && editRanks ? " · ▲▼ or type a # to re-rank" : " · ★ to highlight"}
                  </span>
                </div>
                {renderRankings(view === "myboard" ? RANKINGS : BASE_RANKINGS, view === "myboard")}
              </div>
            ) : (
              <div className="wr-grid" style={{ marginTop: 14 }}>
            {/* BPA */}
            <div className="wr-card wr-soft">
              <div className="wr-bpa-head">
                <div className="wr-pills">
                  {["ALL", "QB", "RB", "WR", "TE", "FAV"].map((p) => (
                    <button key={p} data-pos={p} className={`wr-pill${posFilter === p ? " active" : ""}`}
                      onClick={() => setPosFilter(p)}>
                      {p === "FAV" ? "★ Highlights" : p}
                    </button>
                  ))}
                </div>
                <label className="wr-toggle" onClick={() => setHideDrafted((s) => !s)}>
                  {hideDrafted ? <CheckCircle2 size={15} color="#23e6a8" /> : <Circle size={15} />} hide drafted
                </label>
                <div className="wr-search">
                  <Search size={14} />
                  <input placeholder="Search player" value={query} onChange={(e) => setQuery(e.target.value)} />
                </div>
              </div>
              <div className={`wr-list${density === "compact" ? " compact" : ""}`}>{renderList()}</div>
            </div>

            {/* sidebar */}
            <div className="wr-side">
              {/* on the clock */}
              <div className="wr-card wr-soft wr-sec">
                <h3><Activity size={14} /> On The Clock</h3>
                {clock ? (
                  <div className={`wr-clockbig ${itsMe ? "you" : ""}`}>
                    {itsMe ? "Your pick — go!" : `Pick ${clock.next} · Round ${clock.round}`}
                    <span className="big">{itsMe ? "YOU'RE UP" : clock.onClock}</span>
                    {!itsMe && clock.tillMine != null && (
                      <div className="wr-mini">You're up in <b className="wr-mono">{clock.tillMine}</b> pick{clock.tillMine === 1 ? "" : "s"}.</div>
                    )}
                  </div>
                ) : (
                  <div className="wr-clockbig">
                    {draftMeta?.status === "complete" ? "Draft is complete." : "Waiting for the draft to start."}
                    <span className="big">{draftMeta?.status === "complete" ? "✓ DONE" : "PRE-DRAFT"}</span>
                  </div>
                )}
              </div>

              {/* my roster */}
              <div className="wr-card wr-soft wr-sec">
                <h3><Users size={14} /> Your Roster {myUserId ? "" : "(add username to track)"}</h3>
                <div className="wr-counts">
                  {["QB", "RB", "WR", "TE"].map((p) => (
                    <span className="wr-count" key={p}>
                      <span style={{ width: 8, height: 8, borderRadius: 2, background: posColor(p), display: "inline-block" }} />
                      {p} <b>{myCounts[p]}</b>
                    </span>
                  ))}
                </div>
                {lineup.filled.map((s, i) => (
                  <div className="wr-slot" key={i}>
                    <span className="tag" style={{ color: s.player ? posColor(s.player.pos) : undefined }}>{s.tag}</span>
                    {s.player ? <span className="fill">{s.player.name}</span> : <span className="open">open</span>}
                  </div>
                ))}
                {lineup.bench.length > 0 && (
                  <div className="wr-mini"><b>Bench:</b> {lineup.bench.map((b) => b.name).join(", ")}</div>
                )}
                {myUserId && myPicks.length === 0 && <div className="wr-mini">No picks yet — your board is wide open.</div>}
              </div>

              {/* feed */}
              <div className="wr-card wr-soft wr-sec">
                <h3><RefreshCw size={14} /> Recent Picks</h3>
                {recent.length === 0 ? (
                  <div className="wr-mini">No picks have been made yet.</div>
                ) : (
                  <div className="wr-feed">
                    {recent.map((p) => {
                      const md = p.metadata || {};
                      const nm = `${md.first_name || ""} ${md.last_name || ""}`.trim() || "—";
                      return (
                        <div className="wr-feeditem" key={p.pick_no}>
                          <span className="pk">{p.round}.{String(((p.pick_no - 1) % (teams || 1)) + 1).padStart(2, "0")}</span>
                          <span style={{ width: 6, height: 18, borderRadius: 2, background: posColor((md.position || "").toUpperCase()) }} />
                          <span style={{ fontWeight: 600 }}>{nm}</span>
                          <span className="who">{usersMap[p.picked_by] || `Team ${p.roster_id || "?"}`}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
                <div className="wr-mini" style={{ marginTop: 10 }}>
                  Auto-refresh every {pollSeconds}s.&nbsp;
                  <button className="wr-iconbtn" style={{ display: "inline-flex", padding: "3px 7px", fontSize: 11 }}
                    onClick={() => setPollSeconds((s) => (s === 8 ? 15 : s === 15 ? 30 : s === 30 ? 5 : 8))}>
                    change ({pollSeconds}s)
                  </button>
                </div>
              </div>
            </div>
              </div>
            )}
          </>
        )}

        <div className="wr-footnote">
          Board is <b>creator-consensus weighted</b> — leaning on the{" "}
          <a href="https://www.flockfantasy.com/" target="_blank" rel="noreferrer">Flock Fantasy</a> network
          (Fantasy Stock Exchange, Dynasty Land) ahead of the{" "}
          <a href="https://keeptradecut.com/dynasty-rankings" target="_blank" rel="noreferrer">KeepTradeCut</a> market,
          tuned for Superflex, 6-pt passing TDs, full PPR + the TE bonus, and your 12-team startup (veterans + 2025 class only; 2026 rookies excluded).
          This reflects those creators' general lean, not their exact proprietary numbers — for the real ones, Flock syncs to Sleeper too.
          Tap ★ to flag your own targets. Tiers and notes are a starting point, not gospel.
        </div>
      </div>
    </div>
  );
}
