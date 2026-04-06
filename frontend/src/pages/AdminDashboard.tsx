import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface TeamMember {
  user_id: number;
  name: string;
  role_in_team: string; // "guide" | "student" | etc.
}

interface Team {
  id: number;
  project_id: string;
  members: TeamMember[];
}

export default function AdminDashboard() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const userName = localStorage.getItem('user_name') || 'Admin';

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const handleCreateTeam = () => {
    navigate('/admin/teamform'); // Example route
  };

  useEffect(() => {
    const fetchTeams = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch('http://localhost:8000/admin/teams', {
          headers: {
            'Authorization': `Bearer ${token}`,
          }
        });
        if (response.ok) {
          const data = await response.json();
          setTeams(data);
        } else {
          console.error("Failed to load teams");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTeams();
  }, []);

  return (
    <div className="min-h-screen bg-base-200 w-full flex flex-col">
      <header className="navbar bg-base-100 shadow-md px-4 sm:px-8 py-3 w-full">
        <div className="flex-1">
          <h2 className="text-xl font-bold text-base-content m-0">Hi {userName}, welcome to admin dashboard</h2>
        </div>
        <div className="flex flex-none gap-4">
          <button className="btn btn-primary text-white font-bold tracking-wide" onClick={handleCreateTeam}>
            + Create New Team
          </button>
          <button className="btn btn-outline border-base-content/30 text-base-content font-bold hover:bg-base-content/10" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 flex flex-col w-full max-w-7xl mx-auto">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <span className="loading loading-spinner loading-lg text-primary"></span>
          </div>
        ) : teams.length === 0 ? (
          <div className="flex justify-center items-center flex-1 min-h-[50vh]">
            <span className="text-2xl text-base-content/40 font-medium">Create new team</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teams.map((team) => {
              const guides = team.members.filter(m => m.role_in_team === 'guide').map(m => m.name).join(', ') || 'N/A';
              const students = team.members.filter(m => m.role_in_team === 'student').map(m => m.name).join(', ') || 'N/A';

              return (
                <div 
                  key={team.id}
                  className="card bg-primary/5 shadow-sm hover:shadow-xl transition-all cursor-pointer hover:-translate-y-1 border border-primary/20 border-b-[6px] border-b-primary"
                  onClick={() => navigate(`/projects/${team.project_id}`)}
                >
                  <div className="card-body p-6 gap-4">
                    <h3 className="card-title text-lg border-b border-primary/10 pb-2 text-primary tracking-wide font-extrabold">
                      Project ID: <span className="font-semibold text-primary">{team.project_id}</span>
                    </h3>
                    <div className="flex flex-col gap-2 text-sm text-base-content/80">
                      <p><strong className="text-base-content mr-1">Guide:</strong> {guides}</p>
                      <p><strong className="text-base-content mr-1">Students:</strong> {students}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}