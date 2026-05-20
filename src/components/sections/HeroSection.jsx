import { useEffect, useRef } from "react";
import { startFluidSimulation } from "../../lib/fluid/FluidConfig";

export default function HeroSection() {
  const canvasRef = useRef(null);
  const heroRef = useRef(null);
  const mediaImageRef = useRef(null);

  useEffect(() => {
    const simulation = startFluidSimulation(canvasRef.current);

    return () => {
      if (simulation?.renderer) {
        simulation.renderer.dispose();
      }
    };
  }, []);

  useEffect(() => {
    function updateParallax() {
      if (!heroRef.current || !mediaImageRef.current) {
        return;
      }

      const rect = heroRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 1;
      const travel = ((rect.top + rect.height * 0.5) - viewportHeight * 0.5) * -0.08;

      mediaImageRef.current.style.setProperty("--hero-image-shift", `${travel.toFixed(2)}px`);
    }

    updateParallax();
    window.addEventListener("scroll", updateParallax, { passive: true });
    window.addEventListener("resize", updateParallax);

    return () => {
      window.removeEventListener("scroll", updateParallax);
      window.removeEventListener("resize", updateParallax);
    };
  }, []);

  return (
    <div>
      <section className="hero" ref={heroRef}>
        <div className="hero-stage">
          <div className="hero-media" aria-hidden="true">
            <div className="hero-media-image-shell">
              <img
                className="hero-media-image"
                ref={mediaImageRef}
                src="/img/heroBG.jpg"
                alt=""
              />
            </div>
          </div>

          <div className="header">
            <h1>Patrick</h1>
            <h1>Schnittger</h1>
            <h1>UX Designer</h1>
          </div>
        </div>
      </section>
      <canvas id="fluid" ref={canvasRef}></canvas>
    </div>
  );
}
