// Tells the inline script in <head> that this file loaded (see index.html).
window.portfolioReady = true;

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Interactive demo ----------

const pageColours = ["lightyellow", "lightgreen", "lightblue", "lavender"];
let currentColour = "";

function changeMessage() {
    document.getElementById("message").textContent =
        "Amazing! You are learning web development!";
}

function changeBackground() {
    // Pick a colour that is different from the current one so every click visibly changes something.
    const options = pageColours.filter(function (colour) {
        return colour !== currentColour;
    });
    currentColour = options[Math.floor(Math.random() * options.length)];

    document.body.style.backgroundColor = currentColour;
    // The footer sits on the page colour, so switch its text to a dark shade for readability.
    document.body.classList.add("custom-bg");
    document.getElementById("resetBackgroundBtn").hidden = false;
}

function resetBackground() {
    currentColour = "";
    document.body.style.backgroundColor = "";
    document.body.classList.remove("custom-bg");
    document.getElementById("resetBackgroundBtn").hidden = true;
}

function greetVisitor() {
    const name = document.getElementById("visitorName").value.trim();

    if (name === "") {
        document.getElementById("greeting").textContent =
            "Please enter your name first!";
    } else {
        document.getElementById("greeting").textContent =
            "Hello, " + name + "! Welcome to my website.";
    }
}

const greetForm = document.getElementById("greetForm");
if (greetForm) {
    // A form lets visitors press Enter as well as click the button.
    greetForm.addEventListener("submit", function (event) {
        event.preventDefault();
        greetVisitor();
    });
}

document.getElementById("changeMessageBtn").addEventListener("click", changeMessage);
document.getElementById("changeBackgroundBtn").addEventListener("click", changeBackground);
document.getElementById("resetBackgroundBtn").addEventListener("click", resetBackground);

// ---------- Skill progress bars ----------
// Each bar fills to its data-progress value the first time its section scrolls into view.

const skillBars = document.querySelectorAll(".skill-progress");

function fillSkillBars() {
    skillBars.forEach(function (bar) {
        const progress = Number(bar.dataset.progress) || 0;
        bar.style.width = progress + "%";
    });
}

// ---------- Scroll reveal ----------

const revealSections = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) {
                return;
            }
            entry.target.classList.add("is-visible");

            if (entry.target.id === "skills") {
                fillSkillBars();
            }
            revealObserver.unobserve(entry.target);
        });
    }, { rootMargin: "0px 0px -10% 0px" });

    revealSections.forEach(function (section) {
        revealObserver.observe(section);
    });
} else {
    // Old browsers or reduced-motion: show everything straight away.
    revealSections.forEach(function (section) {
        section.classList.add("is-visible");
    });
    fillSkillBars();
}

// ---------- Highlight the current section in the navigation ----------

const navLinks = document.querySelectorAll(".nav-links a");
const trackedSections = document.querySelectorAll("main section[id]");

if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) {
                return;
            }
            navLinks.forEach(function (link) {
                const isCurrent = link.getAttribute("href") === "#" + entry.target.id;
                link.classList.toggle("active", isCurrent);
                if (isCurrent) {
                    link.setAttribute("aria-current", "true");
                    // Keep the active link visible when the nav scrolls sideways on small phones.
                    const holder = link.parentElement;
                    if (holder.scrollWidth > holder.clientWidth) {
                        holder.scrollTo({
                            left: link.offsetLeft - holder.clientWidth / 2 + link.clientWidth / 2,
                            behavior: prefersReducedMotion ? "auto" : "smooth"
                        });
                    }
                } else {
                    link.removeAttribute("aria-current");
                }
            });
        });
    }, { rootMargin: "-40% 0px -55% 0px" });

    trackedSections.forEach(function (section) {
        navObserver.observe(section);
    });

    // Clear the highlight when the visitor is back at the top of the page.
    window.addEventListener("scroll", function () {
        if (window.scrollY < 200) {
            navLinks.forEach(function (link) {
                link.classList.remove("active");
                link.removeAttribute("aria-current");
            });
        }
    }, { passive: true });
}

// ---------- Contact form (sent through Formspree) ----------

const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

function setFormStatus(message, state) {
    if (formStatus) {
        formStatus.textContent = message;
        formStatus.dataset.state = state || "";
    }
}

// Returns an error message for a field, or an empty string if it is fine.
function getFieldError(field) {
    const value = field.value.trim();

    if (field.name === "name") {
        return value ? "" : "Please enter your name.";
    }
    if (field.name === "email") {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "Please enter a valid email address.";
    }
    return value.length >= 10 ? "" : "Please write at least 10 characters.";
}

function validateField(field) {
    const error = getFieldError(field);
    document.getElementById(field.id + "Error").textContent = error;
    field.setAttribute("aria-invalid", error ? "true" : "false");
    return !error;
}

if (contactForm) {
    const fields = Array.from(contactForm.querySelectorAll("[required]"));

    // Use our own messages. Without JavaScript the browser's built-in checks still apply.
    contactForm.noValidate = true;

    fields.forEach(function (field) {
        // Re-check as the visitor types, but only after an error has been shown.
        field.addEventListener("input", function () {
            if (field.getAttribute("aria-invalid") === "true") {
                validateField(field);
            }
        });
    });

    contactForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const invalid = fields.filter(function (field) {
            return !validateField(field);
        });
        if (invalid.length) {
            setFormStatus("");
            invalid[0].focus();
            return;
        }

        const submitButton = contactForm.querySelector("button[type='submit']");
        const name = document.getElementById("contactName").value.trim();

        submitButton.disabled = true;
        submitButton.textContent = "Sending...";
        contactForm.setAttribute("aria-busy", "true");
        setFormStatus("");

        try {
            const response = await fetch(contactForm.action, {
                method: "POST",
                body: new FormData(contactForm),
                headers: { Accept: "application/json" }
            });

            if (response.ok) {
                contactForm.reset();
                setFormStatus(
                    "Thank you, " + name + "! Your message has been sent.",
                    "success"
                );
            } else {
                setFormStatus("Something went wrong. Please try again.", "error");
            }
        } catch (error) {
            setFormStatus(
                "Could not send. Check your connection and try again.",
                "error"
            );
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Send Message";
            contactForm.removeAttribute("aria-busy");
        }
    });
}

// ---------- Typing effect ----------

const typingText = document.getElementById("typing-text");

const phrases = [
    "Aspiring Frontend Developer",
    "Software Engineering Student",
    "Learning HTML, CSS & JavaScript"
];

let phraseIndex = 0;
let characterIndex = 0;
let deleting = false;

function typeEffect() {
    const currentPhrase = phrases[phraseIndex];

    if (deleting) {
        characterIndex--;
    } else {
        characterIndex++;
    }

    typingText.textContent = currentPhrase.substring(0, characterIndex);

    let speed = deleting ? 50 : 100;

    if (!deleting && characterIndex === currentPhrase.length) {
        deleting = true;
        speed = 1500;
    } else if (deleting && characterIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        speed = 500;
    }

    setTimeout(typeEffect, speed);
}

// Visitors who prefer reduced motion keep the static first phrase instead of the animation.
if (typingText && !prefersReducedMotion) {
    typeEffect();
}