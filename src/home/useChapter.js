import { createContext, useContext, useEffect } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export const StageContext = createContext(null);
export const useStage = () => useContext(StageContext);

// Tells the 3D stage which section is on screen and how far through it the
// visitor is (0 to 1). When a section leaves and no other has taken over,
// the stage goes empty, so 3D bottles never sit over the next section's text.
export function useChapter(name, ref, { start = 'top 55%', end = 'bottom 55%' } = {}) {
  const stage = useStage();
  useEffect(() => {
    if (!stage || !ref.current) return undefined;
    const st = ScrollTrigger.create({
      trigger: ref.current,
      start,
      end,
      onToggle: (self) => {
        if (self.isActive) stage.chapter(name, self.progress);
        else if (stage.state.name === name) stage.chapter('none', 0);
      },
      onUpdate: (self) => self.isActive && stage.chapter(name, self.progress),
    });
    return () => st.kill();
  }, [stage, name, ref, start, end]);
}
