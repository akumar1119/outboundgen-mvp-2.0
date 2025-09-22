// src/components/LandingPage.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from './ui/button';

const LandingPage = () => {
  // State for FAQ accordion
  const [openFaqIndex, setOpenFaqIndex] = useState(null);
  
  // Toggle FAQ item
  const toggleFaq = (index) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };
  
  return (
    <div className="min-h-screen bg-[#0E0E0E] text-white font-sans">
      {/* Background enhancements */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[#0E0E0E]"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiPjxkZWZzPjxwYXR0ZXJuIGlkPSJwYXR0ZXJuIiB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHBhdHRlcm5Vbml0cz0idXNlclNwYWNlT25Vc2UiIHBhdHRlcm5UcmFuc2Zvcm09InJvdGF0ZSg0NSkiPjxyZWN0IHg9IjAiIHk9IjAiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNwYXR0ZXJuKSIvPjwvc3ZnPg==')] opacity-3"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.05)_0%,rgba(0,0,0,0)_70%)]"></div>
      </div>
      
      {/* Navigation */}
      <nav className="flex justify-between items-center p-4 fixed top-0 left-0 right-0 bg-[#0E0E0E]/80 backdrop-blur-sm z-50 border-b border-white/10">
        <div className="container mx-auto flex justify-between items-center">
          <div className="text-2xl font-bold bg-gradient-to-r from-cyan-500 to-purple-500 bg-clip-text text-transparent">
            Outboundgen
          </div>
          <div className="hidden md:flex space-x-8">
            <a href="#features" className="text-white hover:text-cyan-400 transition-colors">Features</a>
            <a href="#pricing" className="text-white hover:text-cyan-400 transition-colors">Pricing</a>
            <a href="#faq" className="text-white hover:text-cyan-400 transition-colors">FAQ</a>
          </div>
          <Link to="/login">
            <Button className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white px-6 py-2 rounded-full transition-all duration-300 hover:-translate-y-1 active:translate-y-0">
              Login
            </Button>
          </Link>
        </div>
      </nav>
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 text-center">
        <div className="container mx-auto">
          <h1 className="text-5xl md:text-6xl font-extrabold mb-6 bg-gradient-to-r from-cyan-500 to-purple-500 bg-clip-text text-transparent">
            AI-Powered B2B Outreach That Converts
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            Transform your cold outreach game with intelligent account research and hyper-personalized email generation. Close more deals, faster.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link to="/signup">
              <Button className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white px-8 py-4 text-lg font-semibold rounded-full transition-all duration-300 hover:-translate-y-1 active:translate-y-0 w-full sm:w-auto">
                Get Started Free
              </Button>
            </Link>
            <Link to="/demo">
              {/* FIXED: Schedule Demo Button styling to match Get Started Free button */}
              <Button className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white px-8 py-4 text-lg font-semibold rounded-full transition-all duration-300 hover:-translate-y-1 active:translate-y-0 w-full sm:w-auto">
                Schedule Demo
              </Button>
            </Link>
          </div>
          
          <div className="flex justify-center gap-12 md:gap-20">
            <div className="text-center">
              <div className="text-4xl font-bold text-cyan-500 mb-2">5x</div>
              <div className="text-gray-400">Higher Response Rate</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-cyan-500 mb-2">90%</div>
              <div className="text-gray-400">Time Saved</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-cyan-500 mb-2">250+</div>
              <div className="text-gray-400">Happy Sales Reps</div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Features Section */}
      <section id="features" className="py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-cyan-500 to-purple-500 bg-clip-text text-transparent">
              Revolutionize Your Outbound Game
            </h2>
            <p className="text-xl text-gray-400">
              Stop wasting hours on manual research and generic emails. Let AI do the heavy lifting while you focus on closing deals.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-[#1A1A1A] border border-white/10 rounded-xl p-6 transition-all duration-300 hover:border-cyan-500/50">
              <div className="w-12 h-12 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-xl flex items-center justify-center mb-4 text-cyan-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Intelligent Research</h3>
              <p className="text-gray-400">
                Our AI analyzes company data, news, and industry reports to provide comprehensive insights about your prospects, including their pain points and recent developments.
              </p>
            </div>
            
            <div className="bg-[#1A1A1A] border border-white/10 rounded-xl p-6 transition-all duration-300 hover:border-cyan-500/50">
              <div className="w-12 h-12 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-xl flex items-center justify-center mb-4 text-cyan-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Hyper-Personalized Emails</h3>
              <p className="text-gray-400">
                Generate A/B tested emails with perfect tone and messaging tailored to each prospect. Includes LinkedIn message generation for multi-channel outreach.
              </p>
            </div>
            
            <div className="bg-[#1A1A1A] border border-white/10 rounded-xl p-6 transition-all duration-300 hover:border-cyan-500/50">
              <div className="w-12 h-12 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-xl flex items-center justify-center mb-4 text-cyan-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">5x Higher Response Rates</h3>
              <p className="text-gray-400">
                Leverage proven metrics and optimization techniques to achieve significantly higher response rates compared to traditional outbound methods.
              </p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 bg-[#0F0F0F]">
        <div className="container mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-cyan-500 to-purple-500 bg-clip-text text-transparent">
              Simple, Transparent Pricing
            </h2>
            <p className="text-xl text-gray-400">
              Choose the plan that fits your team's needs. All plans include our core AI-powered features.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="bg-[#1A1A1A] border border-white/10 rounded-xl p-8 transition-all duration-300 hover:border-cyan-500/50">
              <h3 className="text-2xl font-bold text-white mb-2">Starter</h3>
              <div className="text-4xl font-bold bg-gradient-to-r from-cyan-500 to-purple-500 bg-clip-text text-transparent mb-4">
                $29<span className="text-lg text-gray-400">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center text-gray-300">
                  <svg className="w-5 h-5 text-cyan-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  100 prospects per month
                </li>
                <li className="flex items-center text-gray-300">
                  <svg className="w-5 h-5 text-cyan-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  300 AI-generated emails
                </li>
                <li className="flex items-center text-gray-300">
                  <svg className="w-5 h-5 text-cyan-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  Basic analytics dashboard
                </li>
                <li className="flex items-center text-gray-300">
                  <svg className="w-5 h-5 text-cyan-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  Email template library
                </li>
                <li className="flex items-center text-gray-300">
                  <svg className="w-5 h-5 text-cyan-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  Standard support
                </li>
              </ul>
              <Link to="/signup?plan=starter">
                <Button className="w-full border border-white/20 text-white hover:bg-white/10 py-3 rounded-lg transition-all duration-300">
                  Get Started
                </Button>
              </Link>
            </div>
            
            <div className="bg-[#1A1A1A] border border-cyan-500/50 rounded-xl p-8 transition-all duration-300 hover:border-cyan-500/70 relative">
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-cyan-500 to-purple-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                Most Popular
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Professional</h3>
              <div className="text-4xl font-bold bg-gradient-to-r from-cyan-500 to-purple-500 bg-clip-text text-transparent mb-4">
                $79<span className="text-lg text-gray-400">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center text-gray-300">
                  <svg className="w-5 h-5 text-cyan-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  500 prospects per month
                </li>
                <li className="flex items-center text-gray-300">
                  <svg className="w-5 h-5 text-cyan-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  1,500 AI-generated emails
                </li>
                <li className="flex items-center text-gray-300">
                  <svg className="w-5 h-5 text-cyan-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  A/B testing capabilities
                </li>
                <li className="flex items-center text-gray-300">
                  <svg className="w-5 h-5 text-cyan-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  CRM integrations
                </li>
                <li className="flex items-center text-gray-300">
                  <svg className="w-5 h-5 text-cyan-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  Advanced analytics
                </li>
                <li className="flex items-center text-gray-300">
                  <svg className="w-5 h-5 text-cyan-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  Priority support
                </li>
              </ul>
              <Link to="/signup?plan=professional">
                <Button className="w-full bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white py-3 rounded-lg transition-all duration-300 hover:-translate-y-1 active:translate-y-0">
                  Start Free Trial
                </Button>
              </Link>
            </div>
            
            <div className="bg-[#1A1A1A] border border-white/10 rounded-xl p-8 transition-all duration-300 hover:border-cyan-500/50">
              <h3 className="text-2xl font-bold text-white mb-2">Enterprise</h3>
              <div className="text-4xl font-bold bg-gradient-to-r from-cyan-500 to-purple-500 bg-clip-text text-transparent mb-4">
                $199<span className="text-lg text-gray-400">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center text-gray-300">
                  <svg className="w-5 h-5 text-cyan-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  Unlimited prospects
                </li>
                <li className="flex items-center text-gray-300">
                  <svg className="w-5 h-5 text-cyan-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  Unlimited AI-generated emails
                </li>
                <li className="flex items-center text-gray-300">
                  <svg className="w-5 h-5 text-cyan-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  Custom AI training
                </li>
                <li className="flex items-center text-gray-300">
                  <svg className="w-5 h-5 text-cyan-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  Team collaboration
                </li>
                <li className="flex items-center text-gray-300">
                  <svg className="w-5 h-5 text-cyan-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  API access
                </li>
                <li className="flex items-center text-gray-300">
                  <svg className="w-5 h-5 text-cyan-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  Dedicated account manager
                </li>
              </ul>
              <Link to="/contact">
                <Button className="w-full border border-white/20 text-white hover:bg-white/10 py-3 rounded-lg transition-all duration-300">
                  Contact Sales
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
      
      {/* FAQ Section */}
      <section id="faq" className="py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-cyan-500 to-purple-500 bg-clip-text text-transparent">
              Frequently Asked Questions
            </h2>
          </div>
          
          <div className="max-w-3xl mx-auto space-y-4">
            {/* FIXED: FAQ Dropdown Behavior */}
            <div className="bg-[#1A1A1A] border border-white/10 rounded-xl overflow-hidden">
              <button 
                className="flex justify-between items-center w-full p-6 text-left"
                onClick={() => toggleFaq(0)}
              >
                <h3 className="text-lg font-medium text-white">How does AI research work for my prospects?</h3>
                <svg 
                  className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${openFaqIndex === 0 ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className={`overflow-hidden transition-all duration-300 ${openFaqIndex === 0 ? 'max-h-96' : 'max-h-0'}`}>
                <div className="px-6 pb-6 text-gray-400">
                  Our AI analyzes multiple data sources including company websites, news articles, industry reports, and social media to build comprehensive profiles of your prospects. It identifies key pain points, recent developments, and opportunities that you can leverage in your outreach.
                </div>
              </div>
            </div>
            
            <div className="bg-[#1A1A1A] border border-white/10 rounded-xl overflow-hidden">
              <button 
                className="flex justify-between items-center w-full p-6 text-left"
                onClick={() => toggleFaq(1)}
              >
                <h3 className="text-lg font-medium text-white">Can I customize the AI-generated emails before sending?</h3>
                <svg 
                  className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${openFaqIndex === 1 ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className={`overflow-hidden transition-all duration-300 ${openFaqIndex === 1 ? 'max-h-96' : 'max-h-0'}`}>
                <div className="px-6 pb-6 text-gray-400">
                  Yes, absolutely! Our platform provides full editing capabilities. You can modify any part of the AI-generated content before sending, ensuring it matches your voice and specific requirements.
                </div>
              </div>
            </div>
            
            <div className="bg-[#1A1A1A] border border-white/10 rounded-xl overflow-hidden">
              <button 
                className="flex justify-between items-center w-full p-6 text-left"
                onClick={() => toggleFaq(2)}
              >
                <h3 className="text-lg font-medium text-white">What integrations do you support?</h3>
                <svg 
                  className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${openFaqIndex === 2 ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className={`overflow-hidden transition-all duration-300 ${openFaqIndex === 2 ? 'max-h-96' : 'max-h-0'}`}>
                <div className="px-6 pb-6 text-gray-400">
                  We support integrations with major CRMs including Salesforce, HubSpot, Pipedrive, and Zoho. We also provide API access for custom integrations with your existing tools and workflows.
                </div>
              </div>
            </div>
            
            <div className="bg-[#1A1A1A] border border-white/10 rounded-xl overflow-hidden">
              <button 
                className="flex justify-between items-center w-full p-6 text-left"
                onClick={() => toggleFaq(3)}
              >
                <h3 className="text-lg font-medium text-white">How do you ensure high deliverability rates?</h3>
                <svg 
                  className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${openFaqIndex === 3 ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className={`overflow-hidden transition-all duration-300 ${openFaqIndex === 3 ? 'max-h-96' : 'max-h-0'}`}>
                <div className="px-6 pb-6 text-gray-400">
                  We follow email deliverability best practices, manage sender reputation, and provide guidance on avoiding spam filters. Our system also monitors deliverability rates and provides recommendations for improvement.
                </div>
              </div>
            </div>
            
            <div className="bg-[#1A1A1A] border border-white/10 rounded-xl overflow-hidden">
              <button 
                className="flex justify-between items-center w-full p-6 text-left"
                onClick={() => toggleFaq(4)}
              >
                <h3 className="text-lg font-medium text-white">Is there a free trial available?</h3>
                <svg 
                  className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${openFaqIndex === 4 ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className={`overflow-hidden transition-all duration-300 ${openFaqIndex === 4 ? 'max-h-96' : 'max-h-0'}`}>
                <div className="px-6 pb-6 text-gray-400">
                  Yes, we offer a 14-day free trial with no credit card required. You can explore all features and see the value Outboundgen brings to your outreach process.
                </div>
              </div>
            </div>
            
            <div className="bg-[#1A1A1A] border border-white/10 rounded-xl overflow-hidden">
              <button 
                className="flex justify-between items-center w-full p-6 text-left"
                onClick={() => toggleFaq(5)}
              >
                <h3 className="text-lg font-medium text-white">Can I use Outboundgen for LinkedIn outreach too?</h3>
                <svg 
                  className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${openFaqIndex === 5 ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className={`overflow-hidden transition-all duration-300 ${openFaqIndex === 5 ? 'max-h-96' : 'max-h-0'}`}>
                <div className="px-6 pb-6 text-gray-400">
                  Yes! Outboundgen generates both email and LinkedIn messages, allowing you to execute multi-channel outreach campaigns from a single platform.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-20 px-4 bg-[#0F0F0F]">
        <div className="container mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6 bg-gradient-to-r from-cyan-500 to-purple-500 bg-clip-text text-transparent">
            Ready to 5x Your Response Rates?
          </h2>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/signup">
              <Button className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white px-8 py-4 text-lg font-semibold rounded-full transition-all duration-300 hover:-translate-y-1 active:translate-y-0">
                Start Your Free Trial
              </Button>
            </Link>
            <Link to="/demo">
              {/* FIXED: Schedule Demo Button styling to match Get Started Free button */}
              <Button className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white px-8 py-4 text-lg font-semibold rounded-full transition-all duration-300 hover:-translate-y-1 active:translate-y-0">
                Schedule Demo
              </Button>
            </Link>
          </div>
          <p className="mt-6 text-gray-400">No credit card required • 14-day free trial • Cancel anytime</p>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="py-12 px-4 bg-[#1A1A1A] border-t border-white/10">
        <div className="container mx-auto">
          <div className="flex flex-col items-center">
            <div className="text-2xl font-bold bg-gradient-to-r from-cyan-500 to-purple-500 bg-clip-text text-transparent mb-2">
              Outboundgen
            </div>
            <p className="text-gray-400 mb-6">AI-powered B2B outreach that converts</p>
            <div className="flex space-x-6 mb-8">
              <a href="/privacy" className="text-gray-400 hover:text-cyan-400 transition-colors">Privacy Policy</a>
              <a href="/terms" className="text-gray-400 hover:text-cyan-400 transition-colors">Terms & Conditions</a>
              <a href="/support" className="text-gray-400 hover:text-cyan-400 transition-colors">Contact Support</a>
            </div>
            <div className="text-gray-500 text-sm">
              © 2024 Outboundgen. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;