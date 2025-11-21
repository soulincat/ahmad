import React from 'react';
import Navigation from './Navigation';

const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-black text-white">
      <Navigation />

      {/* Content */}
      <div className="pt-24 px-6 min-h-screen flex items-center">
        <div className="max-w-7xl mx-auto w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Photo */}
            <div className="order-2 lg:order-1">
              <div className="aspect-[4/5] overflow-hidden">
                <img
                  src="https://raw.githubusercontent.com/soulincat/public/main/Subject.png"
                  alt="Ahmad El Habbal"
                  className="w-full h-full object-cover grayscale"
                />
              </div>
            </div>

            {/* Biography */}
            <div className="order-1 lg:order-2 space-y-8">
              <div>
                <p className="text-sm font-light tracking-widest text-gray-400 uppercase mb-4">
                  Ahmad El Habbal
                </p>
                <h1 className="text-3xl md:text-4xl font-light tracking-wide mb-8">
                  Biography
                </h1>
              </div>

              <div className="space-y-6 text-gray-300 font-light leading-relaxed">
                <p>
                  The Lebanese-born, Dubai-based artist Ahmad El Habbal has documented the ever-changing scene of Middle Eastern culture and contemporary art for more than a decade. In his career as a musician, photographer, and creative director, with a large body of work in such publications as <em>Vogue Arabia</em>, <em>Harper's Bazaar</em>, <em>Esquire Middle East</em>, among others, he has captured major cultural movements and artistic expressions.
                </p>

                <p>
                  In particular, his work documenting the renaissance of Arabic music and the fusion of traditional and contemporary sounds has been featured on major streaming platforms and international music festivals. His photography has been exhibited in galleries across Dubai, Beirut, and London, showcasing the vibrant cultural landscape of the modern Middle East.
                </p>

                <p>
                  His work covering the cultural evolution in the UAE and Lebanon has been acquired by private collectors and cultural institutions. Besides showing at contemporary art galleries in Dubai, Abu Dhabi, Beirut, and London, El Habbal's signature blend of music and visual storytelling has appeared in international exhibitions as far afield as Paris, Berlin, and New York.
                </p>

                <p>
                  He also collaborates with emerging artists across the region, mentoring the next generation of Middle Eastern creatives. He was recently named among the "30 Most Influential Artists Under 30" by <em>Middle East Art Magazine</em> alongside other rising talents in the contemporary art scene.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;