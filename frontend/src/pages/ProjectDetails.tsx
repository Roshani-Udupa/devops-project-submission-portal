import { useParams } from 'react-router-dom';

export default function ProjectDetails() {
  const { projectId } = useParams();

  return (
    <div style={styles.container}>
      <h2>Project Details</h2>
      <p>Project ID: {projectId}</p>
      {/* Empty page layout for now */}
    </div>
  );
}

const styles = {
  container: {
    padding: '2rem',
    minHeight: '100vh',
    backgroundColor: '#f5f7fa'
  }
};