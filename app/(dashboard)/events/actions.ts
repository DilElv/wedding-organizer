"use server";
import { prisma } from "@/lib/prisma"; import { requireSession } from "@/lib/access"; import { revalidatePath } from "next/cache";
const slugify=(s:string)=>s.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");
export async function createEvent(form: FormData) { const u=await requireSession(); if(u.role!=="ADMIN") throw new Error("Hanya admin"); const title=String(form.get("title")); const slug=slugify(String(form.get("slug"))||title)+"-"+Date.now().toString().slice(-4); await prisma.event.create({data:{title,slug,groomName:String(form.get("groom")),brideName:String(form.get("bride")),eventDate:new Date(String(form.get("date"))),venue:String(form.get("venue")),address:String(form.get("address")),createdById:u.id}}); revalidatePath("/events"); }
