import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Save, MessageCircle, Mail, Store, KeyRound } from "lucide-react";
import { db, useSettings, useInvalidate } from "@/lib/data";
import { supabase } from "@/integrations/supabase/client";
import { Card, Field, MediaUploader } from "@/components/admin/fields";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin/settings")({ component: SettingsPage });

function SettingsPage() {
  const { data: s } = useSettings();
  const inv = useInvalidate();
  const [f, setF] = useState({ store_name: "", logo_url: "" as string | null, whatsapp: "", notify_email: "" as string | null });
  useEffect(() => { if (s) setF({ store_name: s.store_name, logo_url: s.logo_url, whatsapp: s.whatsapp, notify_email: s.notify_email }); }, [s]);
  const save = async () => {
    const whatsapp = f.whatsapp.replace(/\D/g, "");
    const { error } = await db.from("settings").update({ ...f, whatsapp, updated_at: new Date().toISOString() }).eq("id", 1);
    if (error) return toast.error(error.message);
    toast.success("تم الحفظ");
    inv("settings");
  };
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold">الإعدادات</h1>
        <Button onClick={save}><Save className="h-4 w-4" /> حفظ</Button>
      </div>
      <Card title="رقم الواتساب">
        <div className="flex items-start gap-3">
          <MessageCircle className="mt-7 h-6 w-6 text-primary" />
          <div className="flex-1"><Field label="الرقم مع رمز البلد بلا +" hint="مثال: 212612345678 — هنا كتوصل طلبات الواتساب"><Input dir="ltr" value={f.whatsapp} onChange={(e) => setF({ ...f, whatsapp: e.target.value })} /></Field></div>
        </div>
      </Card>
      <Card title="إشعارات الطلبات بالإيميل">
        <div className="flex items-start gap-3">
          <Mail className="mt-7 h-6 w-6 text-primary" />
          <div className="flex-1"><Field label="الإيميل لي توصل ليه الطلبات الجديدة"><Input type="email" dir="ltr" value={f.notify_email ?? ""} onChange={(e) => setF({ ...f, notify_email: e.target.value || null })} /></Field></div>
        </div>
      </Card>
      <Card title="المتجر">
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <Store className="mt-7 h-6 w-6 text-primary" />
            <div className="flex-1"><Field label="اسم المتجر"><Input value={f.store_name} onChange={(e) => setF({ ...f, store_name: e.target.value })} /></Field></div>
          </div>
          <Field label="اللوغو">
            <MediaUploader accept="image/*" multiple={false} value={f.logo_url ? [{ url: f.logo_url, type: "image" }] : []} onChange={(m) => setF({ ...f, logo_url: m[0]?.url ?? null })} label="رفع اللوغو" />
          </Field>
        </div>
      </Card>
      <AccountCard />
    </div>
  );
}

function AccountCard() {
  const [email, setEmail] = useState("");
  const [current, setCurrent] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? "")); }, []);
  const save = async () => {
    setBusy(true);
    const { data } = await supabase.auth.getUser();
    const upd: { email?: string; password?: string; current_password?: string } = {};
    if (email && email !== data.user?.email) upd.email = email;
    if (pw) {
      if (pw.length < 8) { setBusy(false); return toast.error("كلمة السر خاصها 8 حروف على الأقل"); }
      upd.password = pw; upd.current_password = current;
    }
    if (!upd.email && !upd.password) { setBusy(false); return toast.info("ما تبدل والو"); }
    const { error } = await supabase.auth.updateUser(upd);
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success(upd.email ? "تم الحفظ. أكد الإيميل الجديد من الرسالة لي وصلاتك" : "تم تبديل كلمة السر");
    setPw(""); setCurrent("");
  };
  return (
    <Card title="حساب الدخول للوحة التحكم">
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <KeyRound className="mt-7 h-6 w-6 text-primary" />
          <div className="flex-1 space-y-4">
            <Field label="إيميل الدخول"><Input type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
            <Field label="كلمة السر الحالية" hint="خاصها غير إلا بغيتي تبدل كلمة السر"><Input type="password" dir="ltr" value={current} onChange={(e) => setCurrent(e.target.value)} /></Field>
            <Field label="كلمة السر الجديدة"><Input type="password" dir="ltr" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
          </div>
        </div>
        <Button onClick={save} disabled={busy}><Save className="h-4 w-4" /> حفظ الحساب</Button>
      </div>
    </Card>
  );
}
