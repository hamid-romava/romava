import type { MongoClient } from "mongodb";
import { listTeamMembers, teamPasswordHash } from "./team-auth";
import { gameDeckIds } from "./team-card-games";

type Player = {id:string; name:string};
type Match = {_id:string; played:Date; players:(Player & {score:number})[]; rounds:number; categories:string[]};

async function matches() {
  const {default: connection} = await import("@/lib/mongodb") as {default:Promise<MongoClient>|null};
  if (!connection) throw new Error("Game storage unavailable");
  return (await connection).db("mydb").collection<Match>("team_card_matches");
}

async function roster() {
  const people:Player[] = (await listTeamMembers()).map(({id,name})=>({id,name}));
  if (teamPasswordHash("manager")) people.push({id:"team:manager",name:"روماوا"});
  if (teamPasswordHash("creator")) people.push({id:"team:creator",name:"تیم تولید"});
  return people;
}

export async function gameLobby(me:string) {
  const db = await matches();
  const [people, totals, recent] = await Promise.all([
    roster(),
    db.aggregate<{_id:string;points:number}>([
      {$unwind:"$players"},{$group:{_id:"$players.id",points:{$sum:"$players.score"}}}
    ]).toArray(),
    db.find().sort({played:-1}).limit(30).toArray()
  ]);
  const points = new Map(totals.map(t=>[t._id,t.points]));
  const players = people.map(p=>({...p,points:points.get(p.id) ?? 0})).sort((a,b)=>b.points-a.points);
  const date = new Intl.DateTimeFormat("fa-IR",{timeZone:"Asia/Tehran",dateStyle:"short",timeStyle:"short"});
  return {me,players,recent:recent.map(m=>({time:date.format(m.played),players:m.players}))};
}

export async function saveGame(me:string, form:FormData) {
  const id = String(form.get("match"));
  const other = String(form.get("opponent"));
  const categories = form.getAll("category").map(String);
  const rounds=categories.length;
  const shared=Number(form.get("shared"));
  const pictures=categories.filter(id=>id==="picture").length;
  const scores=form.getAll("points").map(Number);
  if (!/^[a-f0-9-]{36}$/i.test(id) || me===other || !rounds || rounds>40 ||
      categories.some(c=>!gameDeckIds.includes(c) || categories.filter(v=>v===c).length>5) ||
      !Number.isInteger(shared) || shared<0 || shared>pictures*2 ||
      scores.length!==2 || scores.some(n=>!Number.isInteger(n) || n<0 || n>rounds-pictures)) return false;
  const people=await roster();
  const first=people.find(p=>p.id===me);
  const second=people.find(p=>p.id===other);
  if (!first || !second) return false;
  const players=[first,second].map((p,i)=>({...p,score:scores[i]+shared}));
  const _id=me+":"+id;
  await (await matches()).updateOne({_id},{$setOnInsert:{players,played:new Date(),rounds,categories}},{upsert:true});
  return true;
}
