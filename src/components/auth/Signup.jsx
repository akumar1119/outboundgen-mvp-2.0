// src/components/auth/Signup.jsx (updated to work with your cn function)
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    company: '',
    role: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    const { confirmPassword, ...signupData } = formData;

    try {
      const result = await signup(signupData);

      if (result.success) {
        // Store personal info in localStorage for auto-capture when app loads
        const personalInfoForStorage = {
          name: signupData.name,
          email: signupData.email,
          role: signupData.role,
          company: signupData.company
        };

        localStorage.setItem('userPersonalInfo', JSON.stringify(personalInfoForStorage));

        // Also store individual fields for backward compatibility
        localStorage.setItem('userName', signupData.name);
        localStorage.setItem('userRole', signupData.role);
        localStorage.setItem('userCompany', signupData.company);

        console.log('Signup successful, stored personal info:', personalInfoForStorage);
        navigate('/app'); // Redirect to main app
      } else {
        setError(result.message);
      }
    } catch (error) {
      console.error('Signup error:', error);
      setError('An unexpected error occurred during signup. Please try again.');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0E0E0E] flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-[#1A1A1A] border border-white/10">
        <CardHeader>
          <CardTitle className="text-white text-center">Sign Up for Outboundgen</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-100 border border-red-300 rounded-md text-red-700 text-sm">
                {error}
              </div>
            )}
            
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">
                Full Name
              </label>
              <Input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                className="bg-[#1A1A1A] border border-white/10 text-white placeholder:text-gray-400 focus-visible:border-cyan-500 focus-visible:ring-cyan-500/50"
                placeholder="Enter your full name"
                required
              />
            </div>
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">
                Email
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="bg-[#1A1A1A] border border-white/10 text-white placeholder:text-gray-400 focus-visible:border-cyan-500 focus-visible:ring-cyan-500/50"
                placeholder="Enter your email"
                required
              />
            </div>
            
            <div>
              <label htmlFor="company" className="block text-sm font-medium text-gray-300 mb-1">
                Company
              </label>
              <Input
                id="company"
                name="company"
                type="text"
                value={formData.company}
                onChange={handleChange}
                className="bg-[#1A1A1A] border border-white/10 text-white placeholder:text-gray-400 focus-visible:border-cyan-500 focus-visible:ring-cyan-500/50"
                placeholder="Enter your company"
                required
              />
            </div>
            
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-300 mb-1">
                Role
              </label>
              <Input
                id="role"
                name="role"
                type="text"
                value={formData.role}
                onChange={handleChange}
                className="bg-[#1A1A1A] border border-white/10 text-white placeholder:text-gray-400 focus-visible:border-cyan-500 focus-visible:ring-cyan-500/50"
                placeholder="Your role (e.g., BDR, Sales Manager)"
                required
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1">
                Password
              </label>
              <Input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                className="bg-[#1A1A1A] border border-white/10 text-white placeholder:text-gray-400 focus-visible:border-cyan-500 focus-visible:ring-cyan-500/50"
                placeholder="Create a password"
                required
              />
            </div>
            
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-1">
                Confirm Password
              </label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="bg-[#1A1A1A] border border-white/10 text-white placeholder:text-gray-400 focus-visible:border-cyan-500 focus-visible:ring-cyan-500/50"
                placeholder="Confirm your password"
                required
              />
            </div>
            
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Sign Up'}
            </Button>
            
            <div className="text-center text-sm text-gray-400">
              Already have an account?{' '}
              <a href="/login" className="text-cyan-400 hover:underline">
                Login
              </a>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Signup;