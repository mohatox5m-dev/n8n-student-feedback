import { useState } from "react";
import {
  GraduationCap,
  User,
  Mail,
  BookOpen,
  Star,
  MessageSquare,
  Send,
} from "lucide-react";
import "./App.css";

function App() {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  
  const [formData, setFormData] = useState({
  studentName: "",
  email: "",
  course: "",
  feedback: "",
});

const [error, setError] = useState("");
const [success, setSuccess] = useState("");
const [loading, setLoading] = useState(false);

  const ratingLabels = [
    "Select your rating",
    "Very Poor",
    "Poor",
    "Average",
    "Good",
    "Excellent",
  ];

async function handleSubmit(event) {
  event.preventDefault();

  if (loading) return;

  // Validate student name
  if (formData.studentName.trim().length < 3) {
    setError("Please enter at least 3 characters for your name.");
    return;
  }

  // Validate email address
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(formData.email.trim())) {
    setError("Please enter a valid email address.");
    return;
  }

  // Validate course
  if (!formData.course) {
    setError("Please select a course.");
    return;
  }

  // Validate rating
  if (rating < 1 || rating > 5) {
    setError("Please select a rating between 1 and 5 stars.");
    return;
  }

  // Validate feedback
  if (formData.feedback.trim().length < 10) {
    setError("Please enter at least 10 characters of feedback.");
    return;
  }

  // Prepare data for n8n
  const feedbackData = {
    studentName: formData.studentName.trim(),
    email: formData.email.trim(),
    course: formData.course,
    rating: rating,
    feedback: formData.feedback.trim(),
    submittedAt: new Date().toISOString(),
  };

  // Send feedback to n8n
  setLoading(true);

  try {
    const response = await fetch("/webhook/student-feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(feedbackData),
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const raw = await response.text();
    let result = null;

    try {
      result = raw ? JSON.parse(raw) : null;
    } catch {
      result = null;
    }

    if (result && result.success === false) {
      throw new Error(
        result.message || "The workflow rejected this feedback submission."
      );
    }

    console.log("n8n response:", result ?? raw);

    setSuccess(
      "Thank you! Your feedback has been received for processing."
    );

    // Clear the form after successful submission
    setFormData({
      studentName: "",
      email: "",
      course: "",
      feedback: "",
    });

    setRating(0);
    setHover(0);

  } catch (error) {
    console.error("Error sending feedback:", error);

    setError(
      error.message &&
        error.message !== "Failed to fetch" &&
        !error.message.startsWith("HTTP error")
        ? error.message
        : "Unable to confirm submission. Please check your connection and try again."
    );
  } finally {
    setLoading(false);
  }
}

function handleChange(event) {
  const { name, value } = event.target;

  setFormData({
    ...formData,
    [name]: value,
  });

  setError("");
  setSuccess("");
}

  return (
    <main className="container">
      <div className="feedback-card">

        <header className="header">
          <div className="logo">
            <GraduationCap size={36} />
          </div>

          <h1>Student Feedback</h1>

          <p>
            Share your learning experience and help us
            improve our courses.
          </p>
        </header>

        <form onSubmit={handleSubmit} noValidate>

          {/* Student Name */}
          <div className="form-group">
            <label htmlFor="studentName">
              <User size={18} />
              Student Name
            </label>

            <input
              id="studentName"
              name="studentName"
              type="text"
              placeholder="Enter your full name"
              value={formData.studentName}
              onChange={handleChange}
              required
            />
          </div>

          {/* Email Address */}
          <div className="form-group">
            <label htmlFor="email">
              <Mail size={18} />
              Email Address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email address"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          {/* Course Name */}
          <div className="form-group">
            <label htmlFor="course">
              <BookOpen size={18} />
              Course Name
            </label>

            <select
              id="course"
              name="course"
              value={formData.course}
              onChange={handleChange}
              required
            >
              <option value="">Select your course</option>
              <option>Full Stack Development</option>
              <option>Front-End Development</option>
              <option>Back-End Development</option>
              <option>Data Science</option>
              <option>Cyber Security</option>
              <option>Cloud Computing</option>
            </select>
          </div>

          {/* Star Rating */}
          <div className="form-group">
            <label>How would you rate this course?</label>

            <div className="stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className="star-button"
                  aria-label={`Rate ${star} out of 5`}
                  aria-pressed={rating === star}
                  onClick={() => {
                    setRating(star);
                    setError("");
                    setSuccess("");
                  }}
                  onMouseEnter={() => setHover(star)}
                  onMouseLeave={() => setHover(0)}
                >
                  <Star
                    size={38}
                    color={
                      star <= (hover || rating)
                        ? "#f59e0b"
                        : "#475569"
                    }
                    fill={
                      star <= (hover || rating)
                        ? "#f59e0b"
                        : "none"
                    }
                  />
                </button>
              ))}
            </div>

            <p className="rating-text">
              {ratingLabels[hover || rating]}
            </p>
          </div>

          {/* Feedback Message */}
          <div className="form-group">
            <label htmlFor="feedback">
              <MessageSquare size={18} />
              Feedback Message
            </label>

            <textarea
              id="feedback"
              name="feedback"
              rows="5"
              placeholder="Tell us about your experience..."
              value={formData.feedback}
              onChange={handleChange}
              required
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="error-message" role="alert">
              ⚠️ {error}
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="success-message" role="status">
              ✅ {success}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="submit-button"
            disabled={loading}
          >
            <Send size={20} />
            {loading ? "Submitting..." : "Submit Feedback"}
          </button>

        </form>

        <footer>
          Thank you for helping us improve your learning experience.
        </footer>

      </div>
    </main>
  );
}

export default App;