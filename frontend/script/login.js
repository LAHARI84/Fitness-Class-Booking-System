// login.js - Frontend
// Code maintained and running by Lahari Reddy

// Base URL of your backend
let baseUrl = `https://good-tan-jay.cyclic.app/`;

// DOM Elements
let loginForm = document.querySelector('.login-wrap');
let signupForm = document.querySelector('.signup-wrap');
let title = document.querySelector('title');

let signupToggleBtn = document.querySelector('#toggle-signup');
let loginToggleBtn = document.querySelector('#toggle-login');
let signupBtn = document.querySelector(".signup-btn");
let loginBtn = document.querySelector(".login-btn");

// Toggle to Signup form
signupToggleBtn.onclick = () => {
    loginForm.classList.remove('active');
    signupForm.classList.add('active');
    title.textContent = 'Signup form';
};

// Toggle to Login form
loginToggleBtn.onclick = () => {
    signupForm.classList.remove('active');
    loginForm.classList.add('active');
    title.textContent = 'Login form';
};

// Signup button click
signupBtn.addEventListener("click", (e) => {
    e.preventDefault();
    let name = document.querySelector(".signup-wrap form #name").value;
    let email = document.querySelector(".signup-wrap form #email").value;
    let password = document.querySelector(".signup-wrap form #password").value;

    if (!name || !email || !password) {
        return alert("Please fill all the details!");
    }

    let obj = { name, email, password };
    registerNewUser(obj);
});

// Signup API call
async function registerNewUser(obj) {
    try {
        let res = await fetch(`${baseUrl}/user/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(obj)
        });

        let out = await res.json();

        if (out.msg === "You are already registerd!") {
            alert("You are already registered!");
        } else if (out.msg === "Signup Successfully") {
            alert("You registered successfully!");
        } else {
            alert("Something went wrong!!");
        }
    } catch (error) {
        console.error("Error:", error);
        alert("Something went wrong!!!!");
    }
}

// Login button click
loginBtn.addEventListener("click", (e) => {
    e.preventDefault();
    let email = document.querySelector(".login-wrap form #email").value;
    let password = document.querySelector(".login-wrap form #password").value;

    if (!email || !password) {
        return alert("Please fill all the details!");
    }

    let obj = { email, password };
    loginUser(obj);
});

// Login API call
async function loginUser(obj) {
    try {
        let res = await fetch(`${baseUrl}/user/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(obj)
        });

        let out = await res.json();

        if (out.msg === "Wrong Credentials") {
            alert("Wrong Credentials");
        } else if (out.msg === "login Successfull") {
            // Save token and name in sessionStorage
            sessionStorage.setItem("token", out.token);
            sessionStorage.setItem("name", out.name);

            alert("You login successfully!");

            // Redirect to about.html after login
            window.location.href = "./about.html";
        } else {
            alert("Something went wrong!!");
        }
    } catch (error) {
        console.error("Error:", error);
        alert("Something went wrong!!!!");
    }
}

// Optional: Button to directly go to About page without login
let aboutBtn = document.querySelector("#go-about");
if (aboutBtn) {
    aboutBtn.onclick = () => {
        window.location.href = "./about.html";
    };
}
