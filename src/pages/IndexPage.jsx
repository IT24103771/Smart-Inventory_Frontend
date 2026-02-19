import React, { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Index.css";

const IndexPage = () => {

  const canvasRef = useRef(null);
  const navigate = useNavigate();

  // Auto redirect if logged in
  useEffect(() => {

    const user = localStorage.getItem("currentUser");

    if (user) {
      navigate("/home");
    }

  }, [navigate]);


  // AI PARTICLE NETWORK
  useEffect(() => {

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let particles = [];

    for (let i = 0; i < 70; i++) {

      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        radius: 2
      });

    }

    function animate() {

      ctx.clearRect(0,0,canvas.width,canvas.height);

      // draw particles
      particles.forEach(p => {

        ctx.beginPath();
        ctx.arc(p.x,p.y,p.radius,0,Math.PI*2);
        ctx.fillStyle = "#6366f1";
        ctx.fill();

      });

      // draw connections
      for (let i = 0; i < particles.length; i++) {

        for (let j = i + 1; j < particles.length; j++) {

          let dx = particles[i].x - particles[j].x;
          let dy = particles[i].y - particles[j].y;
          let dist = Math.sqrt(dx*dx + dy*dy);

          if (dist < 120) {

            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);

            ctx.strokeStyle = "rgba(99,102,241,0.2)";
            ctx.stroke();

          }
        }
      }

      // move particles
      particles.forEach(p => {

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

      });

      requestAnimationFrame(animate);
    }

    animate();

  }, []);


  return (

    <div className="index-page">

      {/* AI background */}
      <canvas ref={canvasRef} className="ai-canvas"></canvas>

      {/* floating blobs */}
      <div className="blob blob1"></div>
      <div className="blob blob2"></div>
      <div className="blob blob3"></div>


      {/* floating inventory icons */}
      <div className="floating-icons">

        <div className="icon">📦</div>
        <div className="icon">🤖</div>
        <div className="icon">📊</div>
        <div className="icon">🏪</div>
        <div className="icon">🧾</div>

      </div>


      {/* navbar */}
      <nav className="index-nav">

        <div className="logo">
          Smart Inventory AI
        </div>

        <div>

          <Link to="/login" className="btn btn-ghost">
            Login
          </Link>

          <Link to="/register" className="btn btn-primary">
            Register
          </Link>

        </div>

      </nav>


      {/* hero card */}
      <div className="hero-card">

        <h1>
          Smart Inventory with AI Prediction
        </h1>

        <p>
          Track products, manage inventory batches,
          record sales, apply discounts,
          and use AI to prevent expiry losses.
        </p>

        <div>

          <Link to="/register" className="btn btn-primary btn-large">
            Get Started
          </Link>

          <Link to="/login" className="btn btn-outline btn-large">
            Login
          </Link>

        </div>

      </div>

    </div>
  );
};

export default IndexPage;
