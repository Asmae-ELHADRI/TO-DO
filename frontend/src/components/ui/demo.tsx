import { GlowCard } from "@/components/ui/spotlight-card";
import { Camera, Music, Video } from "lucide-react";

export function Default(){
  return(
    <div className="w-screen h-screen flex flex-row items-center justify-center p-8 gap-10 custom-cursor bg-slate-900 overflow-x-hidden">
      
      <GlowCard glowColor="purple">
        <div className="flex flex-col h-full z-10 text-white p-2">
          <div className="flex-1 w-full rounded-xl overflow-hidden mb-4 relative">
            <img 
              src="https://images.unsplash.com/photo-1516280440502-a25e11f715ea?q=80&w=600&auto=format&fit=crop" 
              alt="Photography" 
              className="object-cover w-full h-full absolute inset-0 transition-transform duration-500 hover:scale-110"
            />
          </div>
          <div className="flex items-center gap-3">
            <Camera className="w-6 h-6 text-purple-400" />
            <div>
              <h3 className="font-semibold text-lg">Photography</h3>
              <p className="text-sm text-slate-300">Capture moments</p>
            </div>
          </div>
        </div>
      </GlowCard>

      <GlowCard glowColor="blue">
        <div className="flex flex-col h-full z-10 text-white p-2">
          <div className="flex-1 w-full rounded-xl overflow-hidden mb-4 relative">
            <img 
              src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600&auto=format&fit=crop" 
              alt="Music" 
              className="object-cover w-full h-full absolute inset-0 transition-transform duration-500 hover:scale-110"
            />
          </div>
          <div className="flex items-center gap-3">
            <Music className="w-6 h-6 text-blue-400" />
            <div>
              <h3 className="font-semibold text-lg">Audio Prod</h3>
              <p className="text-sm text-slate-300">Mix tracks</p>
            </div>
          </div>
        </div>
      </GlowCard>

      <GlowCard glowColor="orange">
        <div className="flex flex-col h-full z-10 text-white p-2">
          <div className="flex-1 w-full rounded-xl overflow-hidden mb-4 relative">
            <img 
              src="https://images.unsplash.com/photo-1536240478700-b869070f9279?q=80&w=600&auto=format&fit=crop" 
              alt="Cinematography" 
              className="object-cover w-full h-full absolute inset-0 transition-transform duration-500 hover:scale-110"
            />
          </div>
          <div className="flex items-center gap-3">
            <Video className="w-6 h-6 text-orange-400" />
            <div>
              <h3 className="font-semibold text-lg">Filmmaking</h3>
              <p className="text-sm text-slate-300">Direct scenes</p>
            </div>
          </div>
        </div>
      </GlowCard>

    </div>
  );
}
