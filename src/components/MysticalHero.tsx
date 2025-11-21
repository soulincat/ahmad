import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { User, Camera, FileText, Palette, Music } from 'lucide-react';

const MysticalHero: React.FC = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const orbsRef = useRef<HTMLDivElement[]>([]);

  const navItems = [
    { name: 'Photography', icon: Camera, path: '/photography' },
    { name: 'Features', icon: FileText, path: '/features' }, 
    { name: 'Music', icon: Music, path: '/music' },
    { name: 'Creative Direction', icon: Palette, path: '/projects' },
    { name: 'About', icon: User, path: '/about' }
  ];

  const orbPositions = [
    { left: '51.3%', top: '23.6%' },
    { left: '57.4%', top: '31.5%' },
    { left: '55.0%', top: '44.3%' },
    { left: '47.5%', top: '44.3%' },
    { left: '45.2%', top: '31.5%' }
  ];

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Initial setup - hide orbs before animation
      gsap.set('.nav-icon', { opacity: 0, scale: 0 });
      
      // Entrance animation
      gsap.to('.nav-icon', {
        opacity: 1,
        scale: 1,
        duration: 1.2,
        stagger: 0.2,
        ease: 'back.out(1.7)',
        delay: 0.5
      });

      // Continuous floating animation for each orb
      orbsRef.current.forEach((orb, index) => {
        if (orb) {
          // Create gentle random floating motion for each orb
          const floatAnimation = () => {
            const randomX = (Math.random() - 0.5) * 20; // Subtle movement within 20px range
            const randomY = (Math.random() - 0.5) * 15; // Subtle movement within 15px range
            
            gsap.to(orb, {
              x: `+=${randomX}`,
              y: `+=${randomY}`,
              duration: 3 + Math.random() * 2, // Random duration between 3-5 seconds
              ease: 'power2.inOut',
              onComplete: floatAnimation // Loop the animation
            });
          };
          
          // Start floating with a delay for each orb
          gsap.delayedCall(index * 0.5, floatAnimation);
        }
      });

      // Hover animations
      const icons = document.querySelectorAll('.nav-icon');
      icons.forEach(icon => {
        const glowElement = icon.querySelector('.icon-glow');
        
        icon.addEventListener('mouseenter', () => {
          gsap.to(icon, { 
            scale: 1.2, 
            duration: 0.3, 
            ease: 'power2.out' 
          });
          
          gsap.to(glowElement, { 
            scale: 1.5, 
            opacity: 0.8, 
            duration: 0.3 
          });
        });

        icon.addEventListener('mouseleave', () => {
          gsap.to(icon, { 
            scale: 1, 
            duration: 0.4, 
            ease: 'power2.out' 
          });
          
          gsap.to(glowElement, { 
            scale: 1, 
            opacity: 0.4, 
            duration: 0.4 
          });
        });
      });

    }, heroRef);

    return () => ctx.revert();
  }, []);

  const addOrbRef = (el: HTMLDivElement | null, index: number) => {
    if (el) {
      orbsRef.current[index] = el;
    }
  };

  return (
    <div 
      ref={heroRef}
      className="relative min-h-screen w-full overflow-hidden bg-black"
      style={{
        backgroundImage: `url('https://raw.githubusercontent.com/soulincat/public/main/hero_ahmad.avif')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Overlay for better contrast */}
      <div className="absolute inset-0 bg-black bg-opacity-30 z-10"></div>
      
      {/* CSS Styles for Orbs */}
      <style jsx>{`
        .nav-icon-container {
          position: absolute;
          transform: translate(-50%, -50%);
        }
        .icon-1 { left: 48%; top: 18%; }
        .icon-2 { left: 62%; top: 28%; }
        .icon-3 { left: 60%; top: 52%; }
        .icon-4 { left: 40%; top: 52%; }
        .icon-5 { left: 38%; top: 28%; }
      `}</style>
      
      {/* Navigation Icons Container */}
      <div className="relative z-30 min-h-screen">
        {navItems.map((item, index) => {
          const IconComponent = item.icon;
          return (
          <div
            key={item.name}
            ref={(el) => addOrbRef(el, index)}
            className={`nav-icon-container icon-${index + 1}`}
          >
            <a
              href={item.path}
            className="nav-icon cursor-pointer group w-8 h-8 flex items-center justify-center relative"
          >
            {/* Icon */}
            <IconComponent className="w-8 h-8 text-white drop-shadow-lg transition-all duration-300 group-hover:scale-125" />
            
            {/* Tooltip */}
            <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
              <div className="bg-black bg-opacity-80 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                {item.name}
              </div>
            </div>
          </a>
          </div>
          );
        })}
      </div>
    </div>
  );
};

export default MysticalHero;