import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setExperts, setLoading, setError, setFilters } from '../../store/expertSlice';
import api from '../../services/api';
import { Search, Star, MapPin, Clock, ChevronRight, ChevronLeft, ChevronRightIcon } from 'lucide-react';

const CATEGORIES = ['All', 'Business', 'Legal', 'Healthcare', 'Finance', 'Technology', 'Other'];

function ExpertCard({ expert, onSelect }) {
  const user = expert.user || {};
  const name = user.name || 'Expert';
  const avatar = user.avatar || name.slice(0, 2).toUpperCase();

  return (
    <div className="card animate-fade-in-up" style={{ cursor: 'pointer' }} onClick={() => onSelect(expert._id)}>
      <div style={{ padding: 'var(--sp-lg)' }}>
        <div style={{ display: 'flex', gap: 14, marginBottom: 16 }}>
          <div className="avatar avatar-lg" style={{ background: expert.avatarColor || '#1a2b3c' }}>{avatar}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 17, color: 'var(--primary-container)', lineHeight: 1.3 }}>{name}</div>
            <div style={{ fontSize: 13, color: 'var(--on-surface-variant)', marginTop: 3, lineHeight: 1.4 }}>{expert.title}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
              <div className="stars">
                {[1, 2, 3, 4, 5].map((i) => (
                  <span key={i} className="star" style={{ fontSize: 13, color: i <= Math.round(expert.rating || 0) ? '#f59e0b' : '#e2e8f0' }}>★</span>
                ))}
              </div>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{expert.rating?.toFixed(1) || 'New'}</span>
              <span style={{ fontSize: 12, color: 'var(--on-surface-variant)' }}>({expert.reviewCount || 0})</span>
            </div>
          </div>
          <span style={{ background: 'var(--surface-container)', color: 'var(--secondary)', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 'var(--radius-full)', textTransform: 'uppercase', letterSpacing: '0.04em', height: 'fit-content' }}>
            {expert.category}
          </span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
          {(expert.expertise || []).slice(0, 3).map((tag) => (
            <span key={tag} style={{ background: 'var(--surface-container)', color: 'var(--on-surface-variant)', fontSize: 12, fontWeight: 500, padding: '3px 10px', borderRadius: 'var(--radius-full)' }}>{tag}</span>
          ))}
          {(expert.expertise || []).length > 3 && (
            <span style={{ color: 'var(--secondary)', fontSize: 12, fontWeight: 500 }}>+{expert.expertise.length - 3} more</span>
          )}
        </div>
        <div style={{ height: 1, background: 'var(--outline-variant)', marginBottom: 14 }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 16 }}>
            {expert.location && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--on-surface-variant)', fontSize: 13 }}>
                <MapPin size={13} /> {expert.location.split(',')[0]}
              </div>
            )}
            {expert.experience && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--on-surface-variant)', fontSize: 13 }}>
                <Clock size={13} /> {expert.experience}
              </div>
            )}
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 18, color: 'var(--primary-container)' }}>${expert.rate}</div>
            <div style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>/ session</div>
          </div>
        </div>
      </div>
      <div style={{ borderTop: '1px solid var(--outline-variant)', padding: '12px var(--sp-lg)', background: 'var(--surface-container)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 6 }}>
          {(expert.availability || []).slice(0, 5).map((day) => (
            <span key={day} style={{ background: 'var(--color-success-bg)', color: 'var(--color-success)', fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 4 }}>{day}</span>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--secondary)', fontSize: 13, fontWeight: 600 }}>
          View Profile <ChevronRight size={15} />
        </div>
      </div>
    </div>
  );
}

export default function ExpertListing() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { experts, loading, error, filters } = useSelector((s) => s.expert);
  const [localSearch, setLocalSearch] = useState(filters.search || '');
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  const fetchExperts = async (page = 1) => {
    dispatch(setLoading(true));
    dispatch(setError(null));
    try {
      const params = { page, limit: 12 };
      if (filters.category && filters.category !== 'All') params.category = filters.category;
      if (filters.search) params.search = filters.search;
      const res = await api.getExperts(params);
      dispatch(setExperts(res.data || []));
      setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      dispatch(setError(err.message));
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => { fetchExperts(1); }, [filters]);

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(setFilters({ search: localSearch }));
  };

  return (
    <div>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, var(--primary-container) 0%, #0a2240 100%)', padding: '56px 0 40px' }}>
        <div className="container">
          <h1 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 40, color: 'white', marginBottom: 12 }}>Browse Experts</h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 17, marginBottom: 32 }}>Connect with vetted professionals for 1-on-1 sessions</p>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10, maxWidth: 600 }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--outline)' }} />
              <input style={{ width: '100%', padding: '13px 14px 13px 44px', borderRadius: 'var(--radius-sm)', border: 'none', fontSize: 15, outline: 'none' }} placeholder="Search by name, expertise, or category…" value={localSearch} onChange={(e) => setLocalSearch(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ padding: '13px 24px' }}>Search</button>
          </form>
        </div>
      </div>

      {/* Category tabs */}
      <div style={{ background: 'white', borderBottom: '1px solid var(--outline-variant)', position: 'sticky', top: 64, zIndex: 90 }}>
        <div className="container" style={{ display: 'flex', gap: 4, overflowX: 'auto', padding: '10px var(--sp-lg)', scrollbarWidth: 'none' }}>
          {CATEGORIES.map((cat) => (
            <button key={cat} onClick={() => dispatch(setFilters({ category: cat }))}
              style={{ padding: '7px 18px', borderRadius: 'var(--radius-full)', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', background: filters.category === cat ? 'var(--secondary)' : 'var(--surface-container)', color: filters.category === cat ? 'white' : 'var(--on-surface-variant)' }}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="container" style={{ padding: '32px var(--sp-lg)' }}>
        {loading && <div className="page-loading"><div className="spinner" /><p>Loading experts…</p></div>}

        {error && !loading && (
          <div style={{ background: '#ffdad6', border: '1px solid var(--error)', borderRadius: 10, padding: 24, textAlign: 'center', color: '#93000a' }}>
            <p style={{ fontWeight: 600, marginBottom: 8 }}>{error}</p>
            <p style={{ fontSize: 14 }}>Make sure the backend is running on port 5000.</p>
            <button className="btn btn-secondary" style={{ marginTop: 12 }} onClick={() => fetchExperts(1)}>Retry</button>
          </div>
        )}

        {!loading && !error && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <p style={{ color: 'var(--on-surface-variant)', fontSize: 14 }}>
                Showing <strong>{experts.length}</strong> of <strong>{pagination.total}</strong> expert{pagination.total !== 1 ? 's' : ''}
              </p>
            </div>

            {experts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '64px 0', color: 'var(--on-surface-variant)' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
                <h3 style={{ fontFamily: 'Manrope', fontWeight: 600, fontSize: 20, marginBottom: 8 }}>No experts found</h3>
                <p>Try adjusting your search or filters.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 'var(--sp-lg)' }}>
                {experts.map((expert) => (
                  <ExpertCard key={expert._id} expert={expert} onSelect={(id) => navigate(`/expert-profile/${id}`)} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 40 }}>
                <button className="btn btn-secondary btn-sm" disabled={pagination.page <= 1} onClick={() => fetchExperts(pagination.page - 1)}>
                  <ChevronLeft size={16} /> Prev
                </button>
                <span style={{ fontSize: 14, color: 'var(--on-surface-variant)' }}>
                  Page {pagination.page} of {pagination.pages}
                </span>
                <button className="btn btn-secondary btn-sm" disabled={pagination.page >= pagination.pages} onClick={() => fetchExperts(pagination.page + 1)}>
                  Next <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
