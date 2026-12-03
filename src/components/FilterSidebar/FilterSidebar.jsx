import { useState, useEffect } from 'react';
import { X, SlidersHorizontal } from 'lucide-react';
import { categoriesAPI } from '../../services/api';
import './FilterSidebar.css';

const TYPES = ['Full Time', 'Part Time', 'Contract', 'Internship', 'Freelance', 'Remote'];
const EXPERIENCES = ['Entry Level', 'Junior', 'Mid Level', 'Senior', 'Executive'];
const WORK_MODES = ['On-site', 'Remote', 'Hybrid'];
const SALARY_RANGES = ['Under 10,000', '10,000–20,000', '20,000–40,000', '40,000+'];
const LOCATIONS = ['Addis Ababa', 'Dire Dawa', 'Hawassa', 'Bahir Dar', 'Mekelle', 'Adama', 'Remote'];
// Fallback only — real categories are fetched from the server
const FALLBACK_CATEGORIES = [
  'Information Technology', 'Engineering', 'Finance', 'Healthcare',
  'Education', 'Marketing', 'Sales', 'Agriculture', 'Hospitality', 'Administration'
];

export default function FilterSidebar({ filters, onFilterChange, onReset }) {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);

  useEffect(() => {
    categoriesAPI.getAll()
      .then(d => {
        if (d.categories?.length) setCategories(d.categories.map(c => c.name));
      })
      .catch(() => {}); // keep fallback on failure
  }, []);

  const activeCount = Object.values(filters).filter(v => v && v !== 'All').length;

  const Section = ({ title, children }) => (
    <div className="filter-section">
      <h4>{title}</h4>
      {children}
    </div>
  );

  const RadioGroup = ({ name, options, filterKey }) => (
    <div className="radio-group">
      {options.map(opt => (
        <label key={opt} className={`radio-label ${filters[filterKey] === opt ? 'active' : ''}`}>
          <input
            type="radio"
            name={name}
            value={opt}
            checked={filters[filterKey] === opt}
            onChange={() => onFilterChange(filterKey, filters[filterKey] === opt ? '' : opt)}
          />
          {opt}
        </label>
      ))}
    </div>
  );

  return (
    <aside className="filter-sidebar card">
      <div className="filter-header">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={18} />
          <span className="font-semibold">Filters</span>
          {activeCount > 0 && (
            <span className="badge badge-primary">{activeCount}</span>
          )}
        </div>
        {activeCount > 0 && (
          <button className="btn btn-ghost btn-sm" onClick={onReset}>
            <X size={14} /> Clear all
          </button>
        )}
      </div>

      <Section title="Category">
        <RadioGroup name="category" options={categories} filterKey="category" />
      </Section>

      <Section title="Employment Type">
        <RadioGroup name="type" options={TYPES} filterKey="type" />
      </Section>

      <Section title="Experience Level">
        <RadioGroup name="experience" options={EXPERIENCES} filterKey="experience" />
      </Section>

      <Section title="Work Mode">
        <RadioGroup name="workMode" options={WORK_MODES} filterKey="workMode" />
      </Section>

      <Section title="Salary Range (ETB)">
        <RadioGroup name="salaryRange" options={SALARY_RANGES} filterKey="salaryRange" />
      </Section>

      <Section title="Location">
        <RadioGroup name="location" options={LOCATIONS} filterKey="location" />
      </Section>
    </aside>
  );
}
