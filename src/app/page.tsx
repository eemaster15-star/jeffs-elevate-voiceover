import Studio from "@/components/Studio";

export default function Home() {
  const defaultVoiceId = process.env.ELEVATE_DEFAULT_VOICE_ID ?? "";

  return <Studio defaultVoiceId={defaultVoiceId} />;
}
