import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function CreateTeam() {
  const navigate = useNavigate();
  const [projectId, setProjectId] = useState<string>('');
  const [guideEmail, setGuideEmail] = useState<string>('');
  const [evaluatorEmail, setEvaluatorEmail] = useState<string>('');
  
  const [student1, setStudent1] = useState<string>('');
  const [student2, setStudent2] = useState<string>('');
  const [student3, setStudent3] = useState<string>('');
  const [student4, setStudent4] = useState<string>(''); // Optional

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Fetch next project ID
    const fetchNextId = async () => {
      const token = localStorage.getItem('access_token');
      try {
        const response = await fetch('http://localhost:8000/admin/project-id', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setProjectId(data.next_id);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchNextId();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const student_emails = [student1, student2, student3];
    if (student4.trim() !== '') {
      student_emails.push(student4);
    }

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('http://localhost:8000/admin/teams', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          project_id: projectId,
          guide_email: guideEmail,
          evaluator_email: evaluatorEmail,
          student_emails: student_emails
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || 'Failed to create team');
      }

      navigate('/admin/dashboard');
    } catch (err: any) {
      setError(err.message || 'Error occurred during team creation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-base-200 p-4 sm:p-8">
      <div className="card w-full max-w-2xl bg-primary/5 border border-primary/20 shadow-xl rounded-2xl">
        <div className="card-body">
          <h2 className="card-title text-2xl justify-center mb-6 border-b border-primary/10 pb-4 text-primary">Create New Team</h2>

          {error && (
            <div className="alert alert-error shadow-sm mb-4">
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="form-control flex-1">
                <label className="label font-semibold">Project-ID</label>   
                <input
                  type="text"
                  value={projectId}
                  disabled
                  className="input input-bordered bg-base-200 text-base-content/70 w-full cursor-not-allowed"
                />
              </div>

              <div className="form-control flex-1">
                <label className="label font-semibold">
                  <span>Team Guide <span className="text-error ml-1">*</span></span>
                </label>
                <input
                  type="email"
                  required
                  value={guideEmail}
                  onChange={(e) => setGuideEmail(e.target.value)}
                  placeholder="guide@example.com"
                  className="input input-bordered w-full focus:input-primary"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <div className="form-control flex-1">
                <label className="label font-semibold">
                  <span>Evaluator <span className="text-error ml-1">*</span></span>
                </label>
                <input
                  type="email"
                  required
                  value={evaluatorEmail}
                  onChange={(e) => setEvaluatorEmail(e.target.value)}
                  placeholder="evaluator@example.com"
                  className="input input-bordered w-full focus:input-primary"
                />
              </div>
              <div className="hidden sm:block flex-1">
                {/* Empty slot for layout balance */}
              </div>
            </div>

            <div className="text-lg font-bold text-base-content mt-6 mb-2 border-b border-primary/10 pb-2">Team Members</div>

            <div className="form-control w-full">
              <label className="label font-semibold">
                <span>Student 1 <span className="text-error ml-1">*</span></span>
              </label>
              <input
                type="email"
                required
                value={student1}
                onChange={(e) => setStudent1(e.target.value)}
                className="input input-bordered w-full focus:input-primary"
              />
            </div>

            <div className="form-control w-full">
              <label className="label font-semibold">
                <span>Student 2 <span className="text-error ml-1">*</span></span>
              </label>
              <input
                type="email"
                required
                value={student2}
                onChange={(e) => setStudent2(e.target.value)}
                className="input input-bordered w-full focus:input-primary"
              />
            </div>

            <div className="form-control w-full">
              <label className="label font-semibold">
                <span>Student 3 <span className="text-error ml-1">*</span></span>
              </label>
              <input
                type="email"
                required
                value={student3}
                onChange={(e) => setStudent3(e.target.value)}
                className="input input-bordered w-full focus:input-primary"
              />
            </div>

            <div className="form-control w-full">
              <label className="label font-semibold">
                <span>Student 4 (Optional)</span>
              </label>
              <input
                type="email"
                value={student4}
                onChange={(e) => setStudent4(e.target.value)}
                placeholder="Leave blank if team has only 3 members"
                className="input input-bordered w-full focus:input-primary"
              />
            </div>

            <div className="card-actions justify-end mt-6 gap-3">
              <button
                type="button"
                className="btn btn-ghost hover:bg-base-200"
                onClick={() => navigate('/admin/dashboard')}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`btn btn-primary ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                disabled={loading}
              >
                {loading ? (
                   <>
                     <span className="loading loading-spinner"></span>
                     Creating...
                   </>
                ) : 'Create Team'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

