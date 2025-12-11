import { useState } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  reload
} from 'firebase/auth';
import { auth } from './firebase';
import './Auth.css';

function Auth({ onAuthSuccess }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!auth) {
      setError('Firebase is not configured. Please set up your .env file with Firebase credentials.');
      setLoading(false);
      return;
    }

    if (isSignUp) {
      // Sign up
      if (!name.trim()) {
        setError('Please enter your name');
        setLoading(false);
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        setLoading(false);
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters');
        setLoading(false);
        return;
      }

      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        
        // Update the user's display name in Firebase Auth
        const trimmedName = name.trim();
        if (userCredential.user && trimmedName) {
          try {
            await updateProfile(userCredential.user, {
              displayName: trimmedName
            });
            // Reload the user to get the updated displayName
            await reload(userCredential.user);
            console.log('Successfully saved and reloaded user name:', userCredential.user.displayName);
          } catch (updateError) {
            console.error('Error updating user profile:', updateError);
            // Continue anyway - don't block sign-up if update fails
          }
        }
        
        // Reset loading state and call onAuthSuccess
        setLoading(false);
        onAuthSuccess();
      } catch (error) {
        setError(error.message);
        setLoading(false);
      }
    } else {
      // Sign in
      try {
        await signInWithEmailAndPassword(auth, email, password);
        // Reset loading state immediately - onAuthStateChanged will handle the rest
        setLoading(false);
        onAuthSuccess();
      } catch (error) {
        setError(error.message);
        setLoading(false);
      }
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>{isSignUp ? 'Sign Up' : 'Log In'}</h1>
        <p className="auth-subtitle">
          {isSignUp 
            ? 'Create an account to view air quality data' 
            : 'Welcome back! Please log in to continue'}
        </p>
        
        <form onSubmit={handleSubmit} className="auth-form">
          {isSignUp && (
            <div className="form-group">
              <label htmlFor="name" className="form-label">Name</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Enter your name"
                disabled={loading}
                className="form-input"
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email" className="form-label">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your email"
              disabled={loading}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter your password"
              disabled={loading}
              minLength={6}
              className="form-input"
            />
          </div>

          {isSignUp && (
            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Confirm your password"
                disabled={loading}
                minLength={6}
                className="form-input"
              />
            </div>
          )}

          {error && <div className="alert alert-error">{error}</div>}

          <button 
            type="submit" 
            className="btn btn-primary auth-button"
            disabled={loading}
          >
            {loading ? 'Please wait...' : (isSignUp ? 'Sign Up' : 'Log In')}
          </button>
        </form>

        <div className="auth-switch">
          <p>
            {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError('');
                setName('');
                setPassword('');
                setConfirmPassword('');
              }}
              className="switch-button"
            >
              {isSignUp ? 'Log In' : 'Sign Up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Auth;

