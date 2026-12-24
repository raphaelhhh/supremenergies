import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HeatPumpBackdrop({ src, poster }: { src: string; poster: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [allowed, setAllowed] = useState(false);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setAllowed(!media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return <>
    <img src={poster} alt="" aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full object-cover object-right" />
    {allowed && !failed && <video ref={video} data-testid="heat-pump-video" src={src} poster={poster} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" onError={() => setFailed(true)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} className="absolute inset-0 -z-20 h-full w-full object-cover object-right" />}
    <div className="absolute inset-0 -z-10 bg-supreme-primary/90 md:bg-supreme-primary/80" />
    <div className="container-custom mt-8 flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-primary-foreground/80">Visuel illustratif — ne représente pas un chantier SupremEnergies.</p>
      {allowed && !failed && <Button type="button" size="sm" variant="outline" className="border-primary-foreground/40 bg-supreme-primary/60 text-primary-foreground hover:bg-supreme-primary hover:text-primary-foreground" onClick={() => {
        if (playing) video.current?.pause();
        else void video.current?.play().catch(() => setFailed(true));
      }}>{playing ? <Pause size={14} /> : <Play size={14} />}{playing ? "Mettre la vidéo en pause" : "Lire la vidéo"}</Button>}
    </div>
  </>;
}