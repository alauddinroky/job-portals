'use client'
import Link from "next/link";
import { useState } from "react";


// Reusable Button Component for consistency
const Button = ({ href, children, variant = "primary", className = "" }) => {
  const baseClasses = "px-6 py-2.5 rounded-full font-semibold shadow-lg transform hover:scale-105 transition-all duration-300 text-sm sm:text-base";
  
  const variants = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700",
    secondary: "bg-cyan-500 text-white hover:bg-cyan-600",
    outline: "bg-transparent border-2 border-white text-white hover:bg-white hover:text-indigo-600"
  };
  
  return (
    <Link href={href}>
      <button className={`${baseClasses} ${variants[variant]} ${className}`}>
        {children}
      </button>
    </Link>
  );
};

// Feature Card Component for reusability
const FeatureCard = ({ icon, title, description, className = "" }) => (
  <div className={`p-6 bg-white rounded-2xl shadow-xl hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 ${className}`}>
    <div className="text-3xl sm:text-4xl mb-3">{icon}</div>
    <h4 className="text-lg sm:text-xl font-semibold text-indigo-600 mb-2">{title}</h4>
    <p className="text-gray-600 text-sm sm:text-base leading-relaxed">{description}</p>
  </div>
);

export default function HomePage() {

  // Features data
  const features = [
    {
      icon: "📊",
      title: "Centralized Applications",
      description: "Collect and manage CVs in one secure hub with seamless organization."
    },
    {
      icon: "🛠️",
      title: "HR-Focused Tools",
      description: "Filter, tag, and collaborate effortlessly—designed for HR, not forms."
    },
    {
      icon: "⚡",
      title: "Faster Decisions",
      description: "Automate repetitive tasks and focus on hiring the best candidates."
    }
  ];

  // Process steps data
  const processSteps = [
    { icon: "📢", title: "Post a Job", description: "Create and publish job openings in minutes." },
    { icon: "📄", title: "Collect Applications", description: "Securely receive CVs with rich data and notes." },
    { icon: "✅", title: "Manage Efficiently", description: "Collaborate, shortlist, and hire faster with HR tools." }
  ];

  return (
    <main className="min-h-screen flex flex-col bg-gradient-to-b from-gray-50 to-gray-100 text-gray-900">
      
      {/* Hero Section */}
      <section className="flex flex-col md:flex-row items-center justify-between max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 md:py-20 gap-8 sm:gap-10">
        <div className="max-w-lg space-y-4 sm:space-y-6">
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
            Streamline Your <span className="text-indigo-600">Hiring</span> with Ease
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-gray-600 leading-relaxed">
            A modern recruitment platform to manage job postings, collect applications, and empower HR teams with cutting-edge tools.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button href="/dashboard" variant="primary">
              Post a Job
            </Button>
            <Button href="/jobs" variant="secondary">
              View Openings
            </Button>
          </div>
        </div>
        <div className="relative flex justify-center">
          <div className="absolute inset-0 bg-indigo-100 rounded-full blur-3xl opacity-50 animate-pulse"></div>
          <div className="relative z-10 w-64 sm:w-72 md:w-80 h-64 sm:h-72 md:h-80 bg-indigo-500/10 rounded-3xl flex items-center justify-center p-6 sm:p-8">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-16 sm:w-20 md:w-24 h-16 sm:h-20 md:h-24 bg-white rounded-2xl shadow-lg flex items-center justify-center">
                  <span className="text-2xl sm:text-3xl text-indigo-600">
                    {i === 1 ? "👥" : i === 2 ? "📊" : i === 3 ? "📋" : "✅"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gradient-to-r from-indigo-50 to-cyan-50 py-12 sm:py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 text-center mb-8 sm:mb-12">Why Choose Us?</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            {features.map((feature, index) => (
              <FeatureCard
                key={index}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
              />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 md:py-20">
        <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 text-center mb-8 sm:mb-12">How It Works</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
          {processSteps.map((step, index) => (
            <div key={index} className="p-4 sm:p-6 rounded-lg hover:bg-indigo-50 transition-colors duration-300 text-center">
              <div className="text-4xl sm:text-5xl mb-3 sm:mb-4">{step.icon}</div>
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                {index + 1}
              </div>
              <h4 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">{step.title}</h4>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="bg-gray-50 py-12 sm:py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-8 sm:mb-12">What Our Clients Say</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                quote: "This platform cut our hiring time by 40%. Absolutely revolutionary for our HR team.",
                author: "Sarah Johnson",
                role: "HR Director, TechCorp"
              },
              {
                quote: "The applicant tracking system is intuitive and powerful. Our recruitment process has never been smoother.",
                author: "Michael Chen",
                role: "Talent Acquisition Manager"
              },
              {
                quote: "Finally, a recruitment tool designed for HR professionals by people who understand our needs.",
                author: "Jessica Williams",
                role: "CEO, InnovateHR"
              }
            ].map((testimonial, index) => (
              <div key={index} className="bg-white p-4 sm:p-6 rounded-2xl shadow-md">
                <div className="text-indigo-400 text-3xl sm:text-4xl mb-3 sm:mb-4">&quot;</div>
                <p className="text-gray-600 text-sm sm:text-base italic mb-4 sm:mb-6">{testimonial.quote}</p>
                <div>
                  <p className="font-semibold text-gray-900 text-sm sm:text-base">{testimonial.author}</p>
                  <p className="text-xs sm:text-sm text-gray-500">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-indigo-600 to-cyan-500 text-white py-12 sm:py-16 md:py-20 text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-6">Ready to Transform Your Hiring?</h3>
          <p className="text-base sm:text-lg text-indigo-100 mb-6 sm:mb-8 max-w-2xl mx-auto">
            Join thousands of HR professionals who have revolutionized their recruitment process with our platform.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button href="/dashboard" variant="outline" className="mb-4 sm:mb-0">
              Get Started Now
            </Button>
            <Button href="/demo" variant="outline">
              Request a Demo
            </Button>
          </div>
        </div>
      </section>
  
    </main>
  );
}