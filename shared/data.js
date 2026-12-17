// ── Teams ──────────────────────────────────────────────────────────────────
export const TEAMS = [
  { id:'MI',  name:'Mumbai Indians',      short:'Mumbai',    initial:'M', color:'#2563EB', bg:'#1E3A8A', text:'#DBEAFE' },
  { id:'CSK', name:'Chennai Super Kings', short:'Chennai',   initial:'C', color:'#FACC15', bg:'#713F12', text:'#FEF9C3' },
  { id:'RCB', name:'Royal Challengers Bengaluru', short:'Bengaluru', initial:'B', color:'#EF4444', bg:'#7F1D1D', text:'#FEE2E2' },
  { id:'KKR', name:'Kolkata Knight Riders', short:'Kolkata', initial:'K', color:'#A855F7', bg:'#581C87', text:'#F3E8FF' },
  { id:'DC',  name:'Delhi Capitals',      short:'Delhi',     initial:'D', color:'#22D3EE', bg:'#164E63', text:'#CFFAFE' },
  { id:'PBKS',name:'Punjab Kings',        short:'Punjab',    initial:'P', color:'#DC2626', bg:'#450A0A', text:'#FEE2E2' },
  { id:'RR',  name:'Rajasthan Royals',    short:'Rajasthan', initial:'R', color:'#EC4899', bg:'#831843', text:'#FCE7F3' },
  { id:'SRH', name:'Sunrisers Hyderabad', short:'Hyderabad', initial:'H', color:'#F97316', bg:'#7C2D12', text:'#FFEDD5' },
  { id:'GT',  name:'Gujarat Titans',      short:'Gujarat',   initial:'G', color:'#1E3A5F', bg:'#0F172A', text:'#BFDBFE' },
  { id:'LSG', name:'Lucknow Super Giants',short:'Lucknow',   initial:'L', color:'#D946EF', bg:'#701A75', text:'#FAE8FF' },
];
export const teamById = (id) => TEAMS.find(t=>t.id===id);

// ── Players: [name, role, country, baseCr, tier(1=marquee)] ────────────────
// Roles: BAT WK AR BOWL
export const PLAYERS = [
  // Marquee / high base
  ['Virat Kohli','BAT','IND',2.00,1],['Rohit Sharma','BAT','IND',2.00,1],['Jasprit Bumrah','BOWL','IND',2.00,1],
  ['MS Dhoni','WK','IND',2.00,1],['Hardik Pandya','AR','IND',2.00,1],['Rishabh Pant','WK','IND',2.00,1],
  ['Shubman Gill','BAT','IND',2.00,1],['Travis Head','BAT','AUS',2.00,1],['Pat Cummins','BOWL','AUS',2.00,1],
  ['Rashid Khan','BOWL','AFG',2.00,1],['Jos Buttler','WK','ENG',2.00,1],['Sunil Narine','AR','WIN',2.00,1],
  ['Andre Russell','AR','WIN',2.00,1],['Kagiso Rabada','BOWL','RSA',2.00,1],['Trent Boult','BOWL','NZL',2.00,1],
  ['Marcus Stoinis','AR','AUS',2.00,1],['Glenn Maxwell','AR','AUS',2.00,1],['KL Rahul','WK','IND',2.00,1],
  ['Shreyas Iyer','BAT','IND',2.00,1],['Yashasvi Jaiswal','BAT','IND',2.00,1],
  // 1.5 Cr
  ['Suryakumar Yadav','BAT','IND',1.50],['Tilak Varma','BAT','IND',1.50],['Ruturaj Gaikwad','BAT','IND',1.50],
  ['Ravindra Jadeja','AR','IND',1.50],['Axar Patel','AR','IND',1.50],['Kuldeep Yadav','BOWL','IND',1.50],
  ['Mohammed Siraj','BOWL','IND',1.50],['Arshdeep Singh','BOWL','IND',1.50],['Heinrich Klaasen','WK','RSA',1.50],
  ['Aiden Markram','BAT','RSA',1.50],['Quinton de Kock','WK','RSA',1.50],['David Miller','BAT','RSA',1.50],
  ['Sam Curran','AR','ENG',1.50],['Jofra Archer','BOWL','ENG',1.50],['Phil Salt','WK','ENG',1.50],
  ['Harry Brook','BAT','ENG',1.50],['Ben Stokes','AR','ENG',1.50],['Mitchell Starc','BOWL','AUS',1.50],
  ['Josh Hazlewood','BOWL','AUS',1.50],['Adam Zampa','BOWL','AUS',1.50],['Tim David','BAT','AUS',1.50],
  ['Nicholas Pooran','WK','WIN',1.50],['Rovman Powell','BAT','WIN',1.50],['Jason Holder','AR','WIN',1.50],
  ['Kane Williamson','BAT','NZL',1.50],['Rachin Ravindra','AR','NZL',1.50],['Lockie Ferguson','BOWL','NZL',1.50],
  ['Faf du Plessis','BAT','RSA',1.50],['Shimron Hetmyer','BAT','WIN',1.50],['Wanindu Hasaranga','BOWL','SRL',1.50],
  // 1.0 Cr
  ['Devdutt Padikkal','BAT','IND',1.00],['Abhishek Sharma','BAT','IND',1.00],['Riyan Parag','BAT','IND',1.00],
  ['Dhruv Jurel','WK','IND',1.00],['Sanju Samson','WK','IND',1.00],['Ishan Kishan','WK','IND',1.00],
  ['Krunal Pandya','AR','IND',1.00],['Washington Sundar','AR','IND',1.00],['Deepak Chahar','BOWL','IND',1.00],
  ['Bhuvneshwar Kumar','BOWL','IND',1.00],['Harshal Patel','BOWL','IND',1.00],['Varun Chakravarthy','BOWL','IND',1.00],
  ['Ravi Bishnoi','BOWL','IND',1.00],['Yuzvendra Chahal','BOWL','IND',1.00],['Prasidh Krishna','BOWL','IND',1.00],
  ['Mayank Yadav','BOWL','IND',1.00],['Nitish Kumar Reddy','AR','IND',1.00],['Venkatesh Iyer','AR','IND',1.00],
  ['Rinku Singh','BAT','IND',1.00],['Shivam Dube','BAT','IND',1.00],['Nehal Wadhera','BAT','IND',1.00],
  ['Anrich Nortje','BOWL','RSA',1.00],['Keshav Maharaj','BOWL','RSA',1.00],['Marco Jansen','AR','RSA',1.00],
  ['Lungi Ngidi','BOWL','RSA',1.00],['Gerald Coetzee','BOWL','RSA',1.00],['Dewald Brevis','BAT','RSA',1.00],
  ['Moeen Ali','AR','ENG',1.00],['Liam Livingstone','AR','ENG',1.00],['Chris Woakes','AR','ENG',1.00],
  ['Mark Wood','BOWL','ENG',1.00],['Reece Topley','BOWL','ENG',1.00],['Dawid Malan','BAT','ENG',1.00],
  ['Steve Smith','BAT','AUS',1.00],['Marnus Labuschagne','BAT','AUS',1.00],['Alex Carey','WK','AUS',1.00],
  ['Nathan Ellis','BOWL','AUS',1.00],['Spencer Johnson','BOWL','AUS',1.00],['Josh Inglis','WK','AUS',1.00],
  ['Devon Conway','WK','NZL',1.00],['Daryl Mitchell','BAT','NZL',1.00],['Mitchell Santner','AR','NZL',1.00],
  ['Ish Sodhi','BOWL','NZL',1.00],['Tim Southee','BOWL','NZL',1.00],['Finn Allen','WK','NZL',1.00],
  ['Evin Lewis','BAT','WIN',1.00],['Brandon King','BAT','WIN',1.00],['Akeal Hosein','BOWL','WIN',1.00],
  ['Alzarri Joseph','BOWL','WIN',1.00],['Romario Shepherd','AR','WIN',1.00],['Shai Hope','WK','WIN',1.00],
  ['Pathum Nissanka','BAT','SRL',1.00],['Charith Asalanka','BAT','SRL',1.00],['Matheesha Pathirana','BOWL','SRL',1.00],
  ['Maheesh Theekshana','BOWL','SRL',1.00],['Mustafizur Rahman','BOWL','BAN',1.00],['Shakib Al Hasan','AR','BAN',1.00],
  ['Litton Das','WK','BAN',1.00],['Taskin Ahmed','BOWL','BAN',1.00],['Rashid Khan','BOWL','AFG',1.00],
  ['Mujeeb Ur Rahman','BOWL','AFG',1.00],['Rahmanullah Gurbaz','WK','AFG',1.00],['Naveen-ul-Haq','BOWL','AFG',1.00],
  // 0.75 Cr
  ['Sai Sudharsan','BAT','IND',0.75],['Prabhsimran Singh','WK','IND',0.75],['Jitesh Sharma','WK','IND',0.75],
  ['Ashutosh Sharma','BAT','IND',0.75],['Sameer Rizvi','BAT','IND',0.75],['Mushtaq Ahmed','BOWL','IND',0.75],
  ['Akash Deep','BOWL','IND',0.75],['Mukesh Kumar','BOWL','IND',0.75],['Tushar Deshpande','BOWL','IND',0.75],
  ['Khaleel Ahmed','BOWL','IND',0.75],['Avesh Khan','BOWL','IND',0.75],['Yash Dayal','BOWL','IND',0.75],
  ['Shahbaz Ahmed','AR','IND',0.75],['Abdul Samad','BAT','IND',0.75],['Ramandeep Singh','AR','IND',0.75],
  ['Naman Dhir','AR','IND',0.75],['Vijaykumar Vyshak','BOWL','IND',0.75],['Karn Sharma','BOWL','IND',0.75],
  ['Manish Pandey','BAT','IND',0.75],['Mayank Agarwal','BAT','IND',0.75],['Karun Nair','BAT','IND',0.75],
  ['Priyansh Arya','BAT','IND',0.75],['Ayush Badoni','BAT','IND',0.75],['Tristan Stubbs','BAT','RSA',0.75],
  ['Ryan Rickelton','WK','RSA',0.75],['Corbin Bosch','AR','RSA',0.75],['Kwena Maphaka','BOWL','RSA',0.75],
  ['Jacob Bethell','AR','ENG',0.75],['Jamie Smith','WK','ENG',0.75],['Brydon Carse','BOWL','ENG',0.75],
  ['Saqib Mahmood','BOWL','ENG',0.75],['Tom Banton','WK','ENG',0.75],['Beau Webster','AR','AUS',0.75],
  ['Cooper Connolly','AR','AUS',0.75],['Matthew Short','AR','AUS',0.75],['Ben Dwarshuis','BOWL','AUS',0.75],
  ['Michael Bracewell','AR','NZL',0.75],['Bevon Jacobs','BAT','NZL',0.75],['Kyle Jamieson','BOWL','NZL',0.75],
  ['Zak Foulkes','BOWL','NZL',0.75],['Johnson Charles','WK','WIN',0.75],['Sherfane Rutherford','BAT','WIN',0.75],
  ['Gudakesh Motie','BOWL','WIN',0.75],['Shamar Joseph','BOWL','WIN',0.75],['Kusal Mendis','WK','SRL',0.75],
  ['Kamindu Mendis','BAT','SRL',0.75],['Dunith Wellalage','AR','SRL',0.75],['Asitha Fernando','BOWL','SRL',0.75],
  // 0.50 Cr
  ['Aniket Verma','BAT','IND',0.50],['Vignesh Puthur','BOWL','IND',0.50],['Robin Minz','WK','IND',0.50],
  ['Angkrish Raghuvanshi','BAT','IND',0.50],['Vaibhav Suryavanshi','BAT','IND',0.50],['Chetan Sakariya','BOWL','IND',0.50],
  ['Sushant Mishra','BOWL','IND',0.50],['Lizaad Williams','BOWL','RSA',0.50],['Nandre Burger','BOWL','RSA',0.50],
  ['Will Jacks','AR','ENG',0.50],['Josh Tongue','BOWL','ENG',0.50],['Luke Wood','BOWL','ENG',0.50],
  ['Aaron Hardie','AR','AUS',0.50],['Jack Edwards','BOWL','AUS',0.50],['Xavier Bartlett','BOWL','AUS',0.50],
  ['Mitchell Owen','AR','AUS',0.50],['Mark Chapman','BAT','NZL',0.50],['Dean Foxcroft','AR','NZL',0.50],
  ['Roston Chase','AR','WIN',0.50],['Terrance Hinds','BOWL','WIN',0.50],['Odean Smith','AR','WIN',0.50],
  ['Eshan Malinga','BOWL','SRL',0.50],['Vijayakanth Viyaskanth','BOWL','SRL',0.50],['Pavan Rathnayake','BAT','SRL',0.50],
  ['Parvez Hossain Emon','BAT','BAN',0.50],['Tanzid Hasan','BAT','BAN',0.50],['Rishad Hossain','BOWL','BAN',0.50],
  ['Allah Mohammad Ghazanfar','BOWL','AFG',0.50],['Ikram Alikhil','WK','AFG',0.50],['Zadran','BAT','AFG',0.50],
  // 0.30 Cr uncapped
  ['Sarfaraz Khan','BAT','IND',0.30],['Prithvi Shaw','BAT','IND',0.30],['Devdutt Padikkal','BAT','IND',0.30],
  ['Sai Kishore','BOWL','IND',0.30],['Rahul Chahar','BOWL','IND',0.30],['Manav Suthar','AR','IND',0.30],
  ['Swapnil Singh','AR','IND',0.30],['Kumar Kartikeya','BOWL','IND',0.30],['Arjun Tendulkar','AR','IND',0.30],
  ['Hrithik Shokeen','AR','IND',0.30],['Mohsin Khan','BOWL','IND',0.30],['Shivam Mavi','BOWL','IND',0.30],
  ['Kartik Tyagi','BOWL','IND',0.30],['Yudhvir Singh','BOWL','IND',0.30],['Rajat Patidar','BAT','IND',0.30],
  ['Anuj Rawat','WK','IND',0.30],['Mahipal Lomror','BAT','IND',0.30],['Suyash Sharma','BOWL','IND',0.30],
  ['Swapnil Singh','AR','IND',0.30],['Rahul Tewatia','AR','IND',0.30],['David Willey','AR','ENG',0.30],
  ['Moeen Ali','AR','ENG',0.30],['Adil Rashid','BOWL','ENG',0.30],['Chris Jordan','BOWL','ENG',0.30],
  ['Ashton Agar','BOWL','AUS',0.30],['Sean Abbott','BOWL','AUS',0.30],['Marcus Harris','BAT','AUS',0.30],
  ['Colin Munro','BAT','NZL',0.30],['Martin Guptill','BAT','NZL',0.30],['Jimmy Neesham','AR','NZL',0.30],
  ['Carlos Brathwaite','AR','WIN',0.30],['Kieron Pollard','BAT','WIN',0.30],['Dwayne Bravo','AR','WIN',0.30],
  ['Thisara Perera','AR','SRL',0.30],['Angelo Mathews','AR','SRL',0.30],['Dasun Shanaka','AR','SRL',0.30],
];

// Normalize player arrays to objects for property access (name, role, country, basePrice, tier)
export const PLAYERS_OBJ = PLAYERS.map(([name, role, country, baseCr, tier]) => ({
  name, role, country, basePrice: baseCr, tier
}));

export const ROLE_LABEL = { BAT:'Batter', WK:'Wicket-Keeper', AR:'All-Rounder', BOWL:'Bowler' };
export const ROLE_SHORT = { BAT:'BAT', WK:'WK', AR:'AR', BOWL:'BOWL' };

export const BOT_NAMES = ['Arjun','Priya','Rohan','Sneha','Vikram','Ananya','Karthik','Divya','Aditya','Meera','Rahul','Kavya','Nikhil','Pooja','Varun','Ishita','Sanjay','Lakshmi','Deepak','Aisha'];
export const BOT_PERSONAS = [
  { name:'The Strategist', aggression:0.55, maxBidRatio:1.6, desc:'Calm, calculated' },
  { name:'The Aggressor', aggression:0.9, maxBidRatio:2.2, desc:'Bids big, early' },
  { name:'The Bargain Hunter', aggression:0.35, maxBidRatio:1.15, desc:'Waits for value' },
  { name:'The Fan', aggression:0.75, maxBidRatio:1.9, desc:'Loves star players' },
  { name:'The Economist', aggression:0.4, maxBidRatio:1.3, desc:'Protects the purse' },
];

export function nextBid(price) {
  if (price < 1) return +(price + 0.05).toFixed(2);
  if (price < 2) return +(price + 0.10).toFixed(2);
  if (price < 5) return +(price + 0.20).toFixed(2);
  if (price < 10) return +(price + 0.25).toFixed(2);
  return +(price + 0.50).toFixed(2);
}
export function fmt(n){ return Number(n).toFixed(2); }
export function shuffle(a){ const x=[...a]; for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];} return x; }
export function roomCode(){ const c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s=''; for(let i=0;i<6;i++) s+=c[Math.floor(Math.random()*c.length)]; return s; }
