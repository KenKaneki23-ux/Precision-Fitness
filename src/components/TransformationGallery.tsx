const clients = [
  { name: "A. CHEN", duration: "12 WEEKS", type: "TRANSFORMATION", img: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=2070&auto=format&fit=crop" },
  { name: "M. DAVIS", duration: "16 WEEKS", type: "BODY RECOMPOSITION", img: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=2070&auto=format&fit=crop" },
  { name: "K. PATEL", duration: "16 WEEKS", type: "BODY RECOMPOSITION", img: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=2070&auto=format&fit=crop" }
];

export default function TransformationGallery() {
  return (
    <section id="transformations" className="py-24 bg-white/[0.02]">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="font-serif text-4xl md:text-5xl uppercase tracking-wider mb-4">Transformation Showcase Gallery</h2>
          <p className="text-white/40 uppercase text-xs tracking-[0.3em]">Celebrating extraordinary results. Your journey starts here.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {clients.map((c, i) => (
            <div key={i} className="text-center">
              <div className="relative aspect-[4/3] mb-6 rounded-2xl overflow-hidden glass-card">
                <div className="absolute inset-0 grid grid-cols-2">
                  <div className="relative border-r border-white/10">
                    <img src={c.img} alt="Before" className="w-full h-full object-cover grayscale opacity-50" referrerPolicy="no-referrer" />
                    <span className="absolute top-2 left-2 text-[10px] uppercase tracking-widest text-white/40">Before</span>
                  </div>
                  <div className="relative">
                    <img src={c.img} alt="After" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    <span className="absolute top-2 right-2 text-[10px] uppercase tracking-widest text-white/40">After</span>
                  </div>
                </div>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-black/80 backdrop-blur-md rounded-full text-[10px] uppercase tracking-widest">
                  {c.name}
                </div>
              </div>
              <h3 className="font-serif text-xl leading-tight">
                {c.duration} <br />
                {c.type}
              </h3>
            </div>
          ))}
        </div>
        <div className="mt-16 text-center">
          <button className="btn-outline text-xs uppercase tracking-widest px-12">View More Stories</button>
        </div>
      </div>
    </section>
  );
}