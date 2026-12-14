# Mike Anthony B. Pacres — Personal E-Portfolio

A personal portfolio website built with **HTML**, **CSS**, and **JavaScript** that dynamically loads content from data/portfolio.json.

## Features

- **Dynamic JSON Rendering:** Populates the hero, about, skills, projects, education, contacts, and footer sections from data/portfolio.json.

- **Project Search & Technology Filter:** Filter projects by technology (All, HTML, CSS, JavaScript, JSON) and search by keyword.

- **Dark & Light Mode:** Toggle between dark and light themes, saved in localStorage.

- **Responsive Navigation & UI:** Includes a mobile menu toggle, scroll-spy active section highlighting, back-to-top button, and one-click email copy with a toast message.

- **Loading & Error States:** Displays loading and error states with a retry button if data/portfolio.json fails to load.

## Projects in portfolio.json

- **Calculator:** A clean and easy-to-use calculator web project that performs everyday arithmetic with clear input and reset controls.

- **Student Records Management Using JavaScript:** A beginner-friendly student records management app built with JavaScript to add, view, search, and manage student information.

- **Personal E portfolio:** A personal e-portfolio website loaded from JSON data to showcase background, skills, projects, education, and contact links.

## Project Structure

- index.html — Main HTML layout and section containers

- css/style.css — Theme variables, layout, responsive styles, and spacing

- js/script.js — Fetches data/portfolio.json, renders sections, and handles search, filters, theme toggle, and copy actions

- data/portfolio.json — Data source for personal info, skills, projects, education, social links, and footer

- images/ — Profile photo (profile.jpg) and project screenshots (project1.jpg, project2.jpg, project3.jpg)

## How to Run Locally

Because js/script.js uses fetch("data/portfolio.json"), run the project using a local server instead of opening index.html directly via file://:

- **VS Code:** Use the **Live Server** extension and click **Go Live**.

- **Python:** Run python -m http.server in the project folder and open the local address shown.

- **Node.js:** Run npx serve in the project folder.

## Author & Links

- **Name:** Mike Anthony B. Pacres

- **Email:** mikepacres2007@gmail.com

- **Repository:** https://github.com/mikepacres/pacres-mikeanthony-portfolio.git
