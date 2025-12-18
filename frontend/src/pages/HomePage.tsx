import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Users, Dumbbell, ShoppingBag, Award, Star, TrendingUp } from 'lucide-react';
import testimonial1 from '../images/pexels-pixabay-416809.jpg';
import testimonial2 from '../images/pexels-anush-1431283.jpg';
import testimonial3 from '../images/pexels-scottwebb-136405.jpg';

const HomePage: React.FC = () => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  const heroImages = [
    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
    'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
    'https://images.unsplash.com/photo-1554284126-aa88f22d8b74?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2074&q=80',
    'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
    'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80'
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % heroImages.length);
    }, 4000); // Change image every 4 seconds

    return () => clearInterval(interval);
  }, [heroImages.length]);

  const features = [
    {
      icon: <Dumbbell className="h-8 w-8 text-indigo-500" />,
      title: 'Professional Workout Plans',
      description: 'Get personalized workout plans designed by certified trainers.',
      image: 'https://images.pexels.com/photos/8436426/pexels-photo-8436426.jpeg'
    },
    {
      icon: <ShoppingBag className="h-8 w-8 text-green-500" />,
      title: 'Premium Supplements',
      description: 'Shop high-quality supplements and fitness gear at competitive prices.',
      image: 'https://bigsport.am/wp-content/uploads/2020/09/proteine.png'
    },
    {
      icon: <Users className="h-8 w-8 text-purple-500" />,
      title: 'Expert Trainers',
      description: 'Work with experienced trainers who understand your fitness goals.',
      image: 'https://images.pexels.com/photos/4058411/pexels-photo-4058411.jpeg'
    },
    {
      icon: <Award className="h-8 w-8 text-orange-500" />,
      title: 'Proven Results',
      description: 'Join thousands of satisfied members who achieved their fitness goals.',
      image: 'https://images.pexels.com/photos/5327502/pexels-photo-5327502.jpeg'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Weight Loss Success',
      content: "Lost 15kg in 3 months with GainsHub's personalized plan. The trainers are amazing!",
      rating: 5,
      image: testimonial1
    },
    
    {
      name: 'Mike Chen',
      role: 'Muscle Building',
      content: 'Best investment I made for my fitness. The workout plans are detailed and effective.',
      rating: 5,
      image: testimonial2
    },
    {
      name: 'Priya Sharma',
      role: 'Fitness Enthusiast',
      content: 'Love the supplement quality and the convenience of online ordering.',
      rating: 5,
      image: testimonial3
    }
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-gray-900 via-black to-red-900 text-white overflow-hidden">
        {/* Auto-Transitioning Background Images */}
        <div className="absolute inset-0">
          {heroImages.map((image, index) => (
            <div
              key={index}
              className={`absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1000 ease-in-out ${
                index === currentImageIndex ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                backgroundImage: `url("${image}")`
              }}
            ></div>
          ))}
          
          {/* Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900/80 via-black/70 to-red-900/80"></div>
          
          {/* Animated Background Elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-10 left-10 w-4 h-4 bg-red-500 rounded-full animate-pulse opacity-60"></div>
            <div className="absolute top-20 right-20 w-2 h-2 bg-red-400 rounded-full animate-ping opacity-40"></div>
            <div className="absolute bottom-20 left-1/4 w-3 h-3 bg-gray-400 rounded-full animate-pulse delay-1000 opacity-50"></div>
            <div className="absolute top-1/3 right-1/3 w-2 h-2 bg-red-300 rounded-full animate-ping delay-500 opacity-60"></div>
            <div className="absolute bottom-1/3 left-1/3 w-1 h-1 bg-white rounded-full animate-pulse delay-700 opacity-70"></div>
          </div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 z-10">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Track Your Fitness,<br />
              <span className="text-red-500">Fuel Your Goals</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-gray-300">
              Join GainsHub and transform your fitness journey with personalized workout plans, 
              premium supplements, and expert guidance.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="bg-red-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-red-700 transition-all duration-300 transform hover:scale-105 flex items-center justify-center shadow-lg"
              >
                Join Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link
                to="/workout-plans"
                className="border-2 border-red-500 text-red-500 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-red-500 hover:text-white transition-all duration-300 flex items-center justify-center"
              >
                Browse Plans
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Why Choose GainsHub?
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Everything you need to achieve your fitness goals in one comprehensive platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="text-center p-6 rounded-xl bg-gray-800 hover:bg-gray-700 transition-all duration-300 transform hover:scale-105 shadow-lg border border-gray-700"
              >
                <div className="flex justify-center mb-4">
                  {feature.icon}
                </div>
                <img src={feature.image} alt={feature.title} className="rounded-lg mb-4 w-full h-40 object-cover" />
                <h3 className="text-xl font-semibold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-300">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gradient-to-r from-red-900 to-black text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold mb-2 text-red-500">5000+</div>
              <div className="text-gray-300">Happy Members</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2 text-red-500">50+</div>
              <div className="text-gray-300">Expert Trainers</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2 text-red-500">1000+</div>
              <div className="text-gray-300">Workout Plans</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2 text-red-500">98%</div>
              <div className="text-gray-300">Success Rate</div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              What Our Members Say
            </h2>
            <p className="text-xl text-gray-300">
              Real stories from real people who transformed their lives with GainsHub.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="bg-gray-900 p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-700"
              >
                <div className="flex items-center mb-4">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="h-12 w-12 rounded-full mr-4 object-cover border-2 border-red-500"
                  />
                  <div>
                    <div className="font-semibold text-white">{testimonial.name}</div>
                    <div className="text-sm text-gray-400">{testimonial.role}</div>
                  </div>
                </div>
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-red-500 fill-current" />
                  ))}
                </div>
                <p className="text-gray-300 mb-4 italic">
                  "{testimonial.content}"
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-red-600 to-black text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Start Your Fitness Journey?
          </h2>
          <p className="text-xl mb-8 text-gray-300">
            Join GainsHub today and get access to personalized workout plans, premium supplements, and expert guidance.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="bg-red-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-red-700 transition-all duration-300 transform hover:scale-105 flex items-center justify-center shadow-lg"
            >
              Start Free Trial
              <TrendingUp className="ml-2 h-5 w-5" />
            </Link>
            <Link
              to="/contact"
              className="border-2 border-red-500 text-red-500 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-red-500 hover:text-white transition-all duration-300 flex items-center justify-center"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
