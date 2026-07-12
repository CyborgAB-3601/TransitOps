"use client";
import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('Fleet Manager');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const roles = ['Fleet Manager', 'Driver', 'Safety Officer', 'Financial Analyst'];

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Mock authentication
    setTimeout(() => {
      setLoading(false);
      localStorage.setItem('userRole', role);
      if (role === 'Driver') {
        // Mock driver identity by saving the email field as their name for demo purposes, 
        // or default to Abhinav if empty.
        localStorage.setItem('driverName', email || 'Abhinav');
      }
      if (role === 'Financial Analyst') {
        router.push('/analytics');
      } else if (role === 'Safety Officer') {
        router.push('/safety');
      } else if (role === 'Driver') {
        router.push('/driver-dashboard');
      } else {
        router.push('/'); // Redirect to dashboard
      }
    }, 1500);
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'white' }}>
      
      {/* Left Side: Hero Image & Branding */}
      <div style={{ 
        flex: 1, 
        position: 'relative', 
        display: 'flex', 
        flexDirection: 'column', 
        justifyContent: 'space-between',
        padding: '48px',
        color: 'white',
        overflow: 'hidden'
      }}>
        {/* Background Image */}
        <Image 
          src="/login-hero.png" 
          alt="TransitOps Premium Fleet" 
          fill 
          style={{ objectFit: 'cover', objectPosition: 'center' }} 
          priority
        />
        {/* Gradient Overlay for SaaS feel */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(15, 23, 42, 0.4) 100%)',
          zIndex: 1
        }}></div>

        {/* Branding */}
        <div style={{ position: 'relative', zIndex: 10, display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ 
            width: '40px', height: '40px', borderRadius: '12px', 
            background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            boxShadow: '0 4px 12px rgba(37, 99, 235, 0.4)'
          }}>
            <span style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'white' }}>T</span>
          </div>
          <span style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>TransitOps</span>
        </div>

        {/* Hero Text */}
        <div style={{ position: 'relative', zIndex: 10, maxWidth: '480px', paddingBottom: '10vh' }}>
          <h1 style={{ fontSize: '3.5rem', fontWeight: 800, lineHeight: 1.1, marginBottom: '24px', letterSpacing: '-0.03em' }}>
            Command Your Fleet with <span style={{ color: '#60a5fa' }}>Intelligence.</span>
          </h1>
          <p style={{ fontSize: '1.2rem', color: 'rgba(255,255,255,0.8)', lineHeight: 1.6, fontWeight: 300 }}>
            The all-in-one platform for modern logistics. Track maintenance, monitor expenses, and optimize driver performance in real-time.
          </p>
        </div>
      </div>

      {/* Right Side: Auth Form */}
      <div style={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center',
        padding: '48px',
        backgroundColor: '#ffffff'
      }}>
        
        <div style={{ width: '100%', maxWidth: '440px' }} className="fade-in">
          
          {/* Header */}
          <div style={{ marginBottom: '40px', textAlign: 'center' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 700, color: '#0f172a', margin: '0 0 8px 0', letterSpacing: '-0.02em' }}>
              {isLogin ? 'Welcome back' : 'Create an account'}
            </h2>
            <p style={{ color: '#64748b', fontSize: '1rem', margin: 0 }}>
              {isLogin ? 'Enter your details to access your dashboard.' : 'Sign up to start optimizing your fleet today.'}
            </p>
          </div>

          <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Role Selection (SaaS Pill style) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Select Your Role
              </label>
              <div style={{ 
                display: 'flex', flexWrap: 'wrap', gap: '8px', 
                backgroundColor: '#f8fafc', padding: '6px', borderRadius: '16px',
                border: '1px solid #e2e8f0'
              }}>
                {roles.map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    style={{
                      flex: '1 1 45%', // Two columns
                      padding: '10px 16px',
                      borderRadius: '12px',
                      border: 'none',
                      fontSize: '0.9rem',
                      fontWeight: role === r ? 600 : 500,
                      backgroundColor: role === r ? 'white' : 'transparent',
                      color: role === r ? '#0f172a' : '#64748b',
                      boxShadow: role === r ? '0 2px 8px rgba(0,0,0,0.05)' : 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Inputs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {!isLogin && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 500, color: '#334155' }}>Full Name</label>
                  <input 
                    type="text" 
                    placeholder="John Doe" 
                    required={!isLogin}
                    style={{ padding: '14px 16px', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '1rem', outline: 'none', transition: 'border-color 0.2s' }}
                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
                  />
                </div>
              )}
              
              {/* Email / Driver Name */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
                {role === 'Driver' ? 'Driver Name (e.g. Abhinav)' : 'Email Address'}
              </label>
              <input 
                type={role === 'Driver' ? 'text' : 'email'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={role === 'Driver' ? 'Enter your driver name' : 'admin@transitops.com'}
                required
                style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '1rem', outline: 'none', transition: 'border 0.2s', boxSizing: 'border-box' }}
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
              />
            </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 500, color: '#334155' }}>Password</label>
                  {isLogin && <a href="#" style={{ fontSize: '0.85rem', color: '#3b82f6', textDecoration: 'none', fontWeight: 500 }}>Forgot password?</a>}
                </div>
                <input 
                  type="password" 
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••" 
                  required
                  style={{ padding: '14px 16px', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '1rem', outline: 'none', transition: 'border-color 0.2s' }}
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
                />
              </div>
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={loading}
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: '12px',
                border: 'none',
                backgroundColor: '#0f172a',
                color: 'white',
                fontSize: '1rem',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                marginTop: '8px',
                boxShadow: '0 4px 12px rgba(15, 23, 42, 0.2)',
                transition: 'background-color 0.2s ease, transform 0.1s ease',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#1e293b'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#0f172a'}
              onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.98)'}
              onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              {loading ? (
                <div style={{ width: '20px', height: '20px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
              ) : (
                isLogin ? 'Sign In' : 'Create Account'
              )}
            </button>
          </form>

          {/* Toggle */}
          <div style={{ marginTop: '32px', textAlign: 'center', fontSize: '0.95rem', color: '#64748b' }}>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button 
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              style={{ background: 'none', border: 'none', padding: 0, color: '#3b82f6', fontWeight: 600, cursor: 'pointer', fontSize: '0.95rem' }}
            >
              {isLogin ? 'Sign up' : 'Log in'}
            </button>
          </div>

        </div>
      </div>
      
      {/* CSS for loading spinner */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}} />
    </div>
  );
}
