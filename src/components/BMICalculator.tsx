import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { classifyBmi, recommendCourseSlug, type BmiCategory } from '../lib/api';

const STATUS_LABEL: Record<BmiCategory, string> = {
  underweight: 'Underweight',
  healthy: 'Healthy Weight',
  overweight: 'Overweight',
  obese: 'Obese',
};

const RECOMMENDATION: Record<BmiCategory, string> = {
  underweight: 'Recommended: Muscle Gain Program to build size and strength.',
  healthy: 'Recommended: Lean Body Program for definition and performance.',
  overweight: 'Recommended: Fat Loss Program to accelerate your results.',
  obese: 'Recommended: Fat Loss Program to accelerate your results.',
};

export default function BMICalculator() {
  const navigate = useNavigate();
  const [height, setHeight] = useState('180');
  const [weight, setWeight] = useState('80');
  const [bmi, setBmi] = useState<number | null>(24.5);

  const calculate = () => {
    const h = parseFloat(height) / 100;
    const w = parseFloat(weight);
    if (h > 0 && w > 0) {
      setBmi(parseFloat((w / (h * h)).toFixed(1)));
    }
  };

  const category = bmi !== null ? classifyBmi(bmi) : null;
  const getStatus = (val: number) => STATUS_LABEL[classifyBmi(val)];

  return (
    <section id="bmi" className="py-24 container mx-auto px-6">
      <div className="glass-card overflow-hidden grid md:grid-cols-2">
        <div className="p-8 md:p-12 border-b md:border-b-0 md:border-r border-white/10">
          <h2 className="text-3xl font-medium mb-8">Premium BMI Calculator</h2>
          <div className="space-y-6">
            <div>
              <label className="block text-sm text-white/40 mb-2">Height (cm)</label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="input-field"
                placeholder="180"
              />
            </div>
            <div>
              <label className="block text-sm text-white/40 mb-2">Weight (kg)</label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="input-field"
                placeholder="80"
              />
            </div>
            <button onClick={calculate} className="btn-primary w-full shadow-[0_0_20px_rgba(255,255,255,0.1)]">
              Calculate BMI
            </button>
          </div>
        </div>
        <div className="p-8 md:p-12 flex flex-col items-center justify-center text-center bg-white/[0.02] backdrop-blur-sm">
          {bmi && category && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              key={bmi}
              className="flex flex-col items-center"
            >
              <h3 className="font-serif text-4xl md:text-5xl mb-4">
                Your BMI: {bmi} <br />
                <span className="italic">({getStatus(bmi)})</span>
              </h3>
              <p className="text-white/40 max-w-xs mx-auto mb-6">
                {RECOMMENDATION[category]}
              </p>
              <button
                onClick={() => navigate(`/courses/${recommendCourseSlug(category)}`)}
                className="btn-primary shadow-[0_0_20px_rgba(255,255,255,0.1)]"
              >
                View Recommended Program
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}