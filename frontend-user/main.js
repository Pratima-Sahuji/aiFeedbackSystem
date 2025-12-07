console.log("JS LOADED ✅");

const backendURL = "https://aifeedbacksystem.onrender.com";

const stars = document.querySelectorAll(".star");
const ratingText = document.getElementById("ratingText");

let rating = 1;

stars.forEach((star) => {

    star.addEventListener("click", () => {
        rating = Number(star.dataset.value);
        updateStars();
    });

});

function updateStars(){

    stars.forEach(s => {

        if(Number(s.dataset.value) <= rating){
            s.classList.add("selected");
        } else {
            s.classList.remove("selected");
        }

    });

    ratingText.innerText = `Rating: ${rating}`;
}

// Initial state
updateStars();

const btn = document.getElementById("submitBtn");

btn.addEventListener("click", async () => {

    const review = document.getElementById("reviewText").value;

    if(review.trim() === ""){
        alert("Write a review first");
        return;
    }

    document.getElementById("aiResponse").innerText = "🤖 Processing...";

    try{

        const response = await fetch(`${backendURL}/submit-review`, {
            method: "POST",
            headers: {"Content-Type":"application/json"},
            body: JSON.stringify({
                rating: rating,
                review: review
            })
        });

        const data = await response.json();

        document.getElementById("aiResponse").innerText =
            data.review.ai_response;

        // reset
        document.getElementById("reviewText").value = "";
        rating = 1;
        updateStars();

    } catch(error){

        console.error(error);
        document.getElementById("aiResponse").innerText =
            "❌ Cannot reach server";
    }

});
