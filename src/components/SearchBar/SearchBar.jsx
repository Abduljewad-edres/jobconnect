import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, ChevronDown } from 'lucide-react';
import './SearchBar.css';

const LOCATIONS = ['All Locations', 'Addis Ababa', 'Dire Dawa', 'Hawassa', 'Bahir Dar', 'Mekelle', 'Adama', 'Remote'];

export default function SearchBar({ initialKeyword = '', initialLocation = '', onSearch, variant = 'hero' }) {
  const [keyword, setKeyword] = useState(initialKeyword);
  const [location, setLocation] = useState(initialLocation);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({ keyword, location });
    } else {
      const params = new URLSearchParams();
      if (keyword) params.set('search', keyword);
      if (location && location !== 'All Locations') params.set('location', location);
      navigate(`/jobs?${params.toString()}`);
    }
  };

  return (
    <form className={`search-bar search-bar--${variant}`} onSubmit={handleSubmit} role="search">
      <div className="search-field">
        <Search size={18} className="search-icon" />
        <input
          type="search"
          placeholder="Job title, keyword, or company..."
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          aria-label="Search jobs"
        />
      </div>
      <div className="search-divider" />
      <div className="search-field search-location">
        <MapPin size={18} className="search-icon" />
        <select value={location} onChange={e => setLocation(e.target.value)} aria-label="Select location">
          {LOCATIONS.map(l => <option key={l} value={l === 'All Locations' ? '' : l}>{l}</option>)}
        </select>
        <ChevronDown size={14} className="select-arrow" />
      </div>
      <button type="submit" className="btn btn-primary search-btn">
        <Search size={16} /> Search Jobs
      </button>
    </form>
  );
}
