"use server";
import bcrypt from "bcryptjs"; import { prisma } from "@/lib/prisma"; import { requireSession } from "@/lib/access"; import { revalidatePath } from "next/cache"; import { staffSchema } from "@/lib/validation";
export async function createStaff(form:FormData){const u=await requireSession();if(u.role!=="ADMIN")throw new Error("Tidak diizinkan");const parsed=staffSchema.safeParse({name:form.get("name"),email:form.get("email"),password:form.get("password"),eventId:form.get("eventId")});if(!parsed.success)throw new Error(parsed.error.issues[0]?.message||"Data tidak lengkap");const data=parsed.data;await prisma.$transaction(async tx=>{const event=await tx.event.findUnique({where:{id:data.eventId},select:{id:true}});if(!event)throw new Error("Event tidak ditemukan");const staff=await tx.user.create({data:{name:data.name,email:data.email,passwordHash:await bcrypt.hash(data.password,12),role:"STAFF"}});await tx.eventMember.create({data:{userId:staff.id,eventId:data.eventId}})});revalidatePath("/staff")}
export async function assignEvent(form:FormData){const u=await requireSession();if(u.role!=="ADMIN")throw new Error("Tidak diizinkan");const userId=String(form.get("userId")||"");const eventId=String(form.get("eventId")||"");if(!userId||!eventId)throw new Error("Data penugasan tidak lengkap");const [staff,event]=await Promise.all([prisma.user.findFirst({where:{id:userId,role:"STAFF"},select:{id:true}}),prisma.event.findUnique({where:{id:eventId},select:{id:true}})]);if(!staff||!event)throw new Error("Staff atau event tidak ditemukan");await prisma.eventMember.upsert({where:{userId_eventId:{userId,eventId}},update:{},create:{userId,eventId}});revalidatePath("/staff")}

export async function resetStaffPassword(form: FormData) {
  const u = await requireSession();
  if (u.role !== "ADMIN") throw new Error("Tidak diizinkan");
  const userId = String(form.get("userId") || "");
  const password = String(form.get("password") || "");
  if (password.length < 8) throw new Error("Kata sandi minimal 8 karakter.");
  const staff = await prisma.user.findFirst({ where: { id: userId, role: "STAFF" }, select: { id: true } });
  if (!staff) throw new Error("Petugas tidak ditemukan.");
  await prisma.user.update({ where: { id: staff.id }, data: { passwordHash: await bcrypt.hash(password, 12) } });
  revalidatePath("/staff");
}

export async function deleteStaff(form: FormData) {
  const u = await requireSession();
  if (u.role !== "ADMIN") throw new Error("Tidak diizinkan");
  const userId = String(form.get("userId") || "");
  const staff = await prisma.user.findFirst({ where: { id: userId, role: "STAFF" }, select: { id: true } });
  if (!staff) throw new Error("Petugas tidak ditemukan.");
  await prisma.user.delete({ where: { id: staff.id } });
  revalidatePath("/staff");
}

export async function unassignEvent(form: FormData) {
  const u = await requireSession();
  if (u.role !== "ADMIN") throw new Error("Tidak diizinkan");
  const userId = String(form.get("userId") || "");
  const eventId = String(form.get("eventId") || "");
  if (!userId || !eventId) throw new Error("Data penugasan tidak lengkap.");
  await prisma.eventMember.deleteMany({ where: { userId, eventId } });
  revalidatePath("/staff");
}
