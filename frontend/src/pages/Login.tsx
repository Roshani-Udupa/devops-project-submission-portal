import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:8000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      if (!response.ok) {
        throw new Error('Invalid credentials');
      }

      const data = await response.json();
      
      // Save token and name
      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('role', data.role);
      localStorage.setItem('user_name', name);
      
      // Redirect based on role
      switch (data.role) {
        case 'student':
          if (data.project_id) {
            navigate(`/projects/${data.project_id}`);
          } else {
            navigate('/student/dashboard');
          }
          break;
        case 'guide':
          navigate('/guide/dashboard');
          break;
        case 'evaluator':
          navigate('/reviewer/dashboard');
          break;
        case 'admin':
          navigate('/admin/dashboard');
          break;
        default:
          navigate('/');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-base-200">
      <div className="card w-full max-w-md bg-primary/5 border border-primary/20 shadow-xl rounded-2xl">
        <form onSubmit={handleLogin} className="card-body">
          <h2 className="card-title text-2xl justify-center mb-4 text-primary">Login</h2>

          {error && (
            <div className="alert alert-error shadow-sm mb-4">
              <span>{error}</span>
            </div>
          )}

          <div className="form-control w-full">
            <label className="label" htmlFor="name">
              <span className="label-text font-semibold">Name</span>
            </label>
            <input
              id="name"
              type="text"
              placeholder="Your Name"
              className="input input-bordered w-full focus:input-primary"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="form-control w-full">
            <label className="label" htmlFor="email">
              <span className="label-text font-semibold">Email Address</span>
            </label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              className="input input-bordered w-full focus:input-primary"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="form-control w-full">
            <label className="label" htmlFor="password">
              <span className="label-text font-semibold">Password</span>
            </label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              className="input input-bordered w-full focus:input-primary"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="form-control mt-6">
            <button 
              type="submit" 
              className={`btn btn-primary w-full transition-transform hover:scale-[1.02] active:scale-95 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="loading loading-spinner"></span>
                  Logging in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
