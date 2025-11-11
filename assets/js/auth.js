// Login form handler
document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;

      try {
        const data = await apiRequest('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });

        setToken(data.token);
        setUser(data.user);

        showSuccess('successMessage', 'Login successful! Redirecting...');
        setTimeout(() => {
          if (data.user.role === 'admin') {
            window.location.href = 'admin.html';
          } else {
            window.location.href = 'dashboard.html';
          }
        }, 1000);
      } catch (error) {
        showError('errorMessage', error.message);
      }
    });
  }

  // Signup form handler
  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const firstName = document.getElementById('firstName').value;
      const lastName = document.getElementById('lastName').value;
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirmPassword').value;

      if (password !== confirmPassword) {
        showError('errorMessage', 'Passwords do not match');
        return;
      }

      if (password.length < 6) {
        showError('errorMessage', 'Password must be at least 6 characters');
        return;
      }

      try {
        const data = await apiRequest('/auth/signup', {
          method: 'POST',
          body: JSON.stringify({ firstName, lastName, email, password }),
        });

        setToken(data.token);
        setUser(data.user);

        showSuccess('successMessage', 'Account created successfully! Redirecting...');
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 1000);
      } catch (error) {
        showError('errorMessage', error.message);
      }
    });
  }
});

