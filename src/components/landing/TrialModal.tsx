import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";

interface TrialModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function TrialModal({ open, onOpenChange }: TrialModalProps) {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [state, setState] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [consentMarketing, setConsentMarketing] = useState(false);
  const [consentCookies, setConsentCookies] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const isValid =
    firstName.trim() &&
    lastName.trim() &&
    state &&
    email.trim() &&
    consentMarketing &&
    consentCookies;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || submitting) return;
    setErrorMsg("");
    setSubmitting(true);

    const guest_id = crypto.randomUUID();

    const { error } = await supabase.from("trial_leads").insert({
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      state,
      email: email.trim().toLowerCase(),
      phone: phone.trim() || null,
      questions_used: 0,
      questions_limit: 5,
      consent_marketing: true,
      consent_cookies: true,
      guest_id,
    });

    if (error) {
      if (error.code === "23505") {
        setErrorMsg("Este email já está no trial. Faça login →");
      } else {
        setErrorMsg("Erro ao cadastrar. Tente novamente.");
      }
      setSubmitting(false);
      return;
    }

    localStorage.setItem(
      "imobsul_guest",
      JSON.stringify({
        guest_id,
        email: email.trim().toLowerCase(),
        first_name: firstName.trim(),
        questions_used: 0,
        questions_limit: 5,
      })
    );

    onOpenChange(false);
    navigate("/trial");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            Teste o ImobSul Intelligence
          </DialogTitle>
          <DialogDescription>
            5 perguntas gratuitas · Sem cartão de crédito
          </DialogDescription>
        </DialogHeader>

        {/* Google OAuth button */}
        <button
          type="button"
          onClick={async () => {
            const { error } = await supabase.auth.signInWithOAuth({
              provider: 'google',
              options: { redirectTo: `${window.location.origin}/dashboard` },
            });
            if (error) setErrorMsg("Erro ao conectar com Google.");
          }}
          className="w-full flex items-center justify-center gap-3 rounded-lg border border-input bg-background py-2.5 text-sm font-medium hover:bg-accent transition-colors"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
            <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 01-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
            <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853"/>
            <path d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
            <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 6.29C4.672 4.163 6.656 2.58 9 3.58z" fill="#EA4335"/>
          </svg>
          Continuar com o Google
        </button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">ou preencha seus dados</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="trial-fn">Nome *</Label>
              <Input
                id="trial-fn"
                placeholder="João"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="trial-ln">Sobrenome *</Label>
              <Input
                id="trial-ln"
                placeholder="Silva"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Estado *</Label>
            <Select value={state} onValueChange={setState}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione seu estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="RS">Rio Grande do Sul</SelectItem>
                <SelectItem value="SC">Santa Catarina</SelectItem>
                <SelectItem value="PR">Paraná</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="trial-phone">Telefone</Label>
            <Input
              id="trial-phone"
              placeholder="+55 51 99999-9999"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="trial-email">Email *</Label>
            <Input
              id="trial-email"
              type="email"
              placeholder="joao@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {errorMsg && (
              <p className="text-xs text-destructive mt-1">
                {errorMsg.includes("login") ? (
                  <span>
                    Este email já está no trial.{" "}
                    <a href="/login" className="underline font-medium">
                      Faça login →
                    </a>
                  </span>
                ) : (
                  errorMsg
                )}
              </p>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-2">
              <Checkbox
                id="trial-consent"
                checked={consentMarketing}
                onCheckedChange={(v) => setConsentMarketing(v === true)}
              />
              <Label htmlFor="trial-consent" className="text-xs leading-tight cursor-pointer">
                Li e aceito os{" "}
                <a href="/termos" target="_blank" rel="noopener noreferrer" className="underline text-primary hover:opacity-80">Termos de Uso</a>
                {" "}e as comunicações de marketing do ImobSul Intelligence
              </Label>
            </div>
            <div className="flex items-start gap-2">
              <Checkbox
                id="trial-cookies"
                checked={consentCookies}
                onCheckedChange={(v) => setConsentCookies(v === true)}
              />
              <Label htmlFor="trial-cookies" className="text-xs leading-tight cursor-pointer">
                Aceito o uso de cookies para melhorar minha experiência
              </Label>
            </div>
          </div>

          <button
            type="submit"
            disabled={!isValid || submitting}
            className="w-full rounded-lg bg-primary text-primary-foreground py-2.5 text-sm font-semibold hover:opacity-90 disabled:opacity-40 transition-opacity flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 size={16} className="animate-spin" />}
            Começar teste gratuito →
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
