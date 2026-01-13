let isQuestionActive = false;

const correctSound = new Audio("../soundEffect/mixkit-correct-positive-notification-957.wav");
const wrongSound = new Audio("../soundEffect/mixkit-wrong-electricity-buzz-955.wav");
const countDown = new Audio("../soundEffect/ticking_clock-377252.mp3");

var quizOptions = document.getElementById("quizOptions");
var playerName = document.getElementById("playerName");
var categoryMenu = document.getElementById("categoryMenu");
var difficultyOptions = document.getElementById("difficultyOptions");
var questionsNumber = document.getElementById("questionsNumber");
var questions_container = document.getElementById("questionsContainer");
const timerValue = document.querySelector(".timer-value");


function updateLeaderboard(playerName, score) {
    let leaderboard = JSON.parse(localStorage.getItem("leaderboard")) || [];
    
    leaderboard.push({ name: playerName, score: score });

    leaderboard.sort((a, b) => b.score - a.score);

    localStorage.setItem("leaderboard", JSON.stringify(leaderboard));

    return leaderboard;
}




document.addEventListener("keydown", (e) => {
    if(!isQuestionActive) return;
    qq.handleKeyPress(e); // لما المستخدم يضغط أي زر على الكيبورد
});
// validationnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn 
var form_error = document.querySelector(".form-error")


function checkNumberValidate(number){
    if(number.value>50){
    form_error.innerHTML=`<i class="fa-solid fa-circle-exclamation"></i> Maximum 50 questions allowed.`
        showValidationError(form_error)
    }else if(number.value==""){
        form_error.innerHTML=`<i class="fa-solid fa-circle-exclamation"></i> Please enter the number of questions.`
        showValidationError(form_error)
    }else if(number.value<=0){
        form_error.innerHTML=`<i class="fa-solid fa-circle-exclamation"></i> Minimum 1 question required.`
        showValidationError(form_error)
    }else{
        return true
    }
}
function checkNameValidate(pName){
    if(pName.value===""){
        pName.value="Player"
    }
    return true
}
function showValidationError(variable){
    variable.classList.remove("hidden");
    setTimeout(() => {
        variable.classList.add("hidden");
    }, 3000);
}
// loadingggggggggggggggggggg
function showLoading(){
    return `
        <div class="loading-overlay">
            <div class="loading-spinner"></div>
            <p class="loading-text">Loading Questions...</p>
        </div>
    `
}


var questions;
var currentQuiz;
var qq;
var startQuiz = document.getElementById("startQuiz")
startQuiz.addEventListener("click",async function(){
    if(checkNumberValidate(questionsNumber)&&checkNameValidate(playerName)){
        quizOptions.classList.add("hidden")
        questions_container.innerHTML=showLoading();
        currentQuiz=new Quiz(categoryMenu.value,difficultyOptions.value,questionsNumber.value);
        questions= await currentQuiz.getAllQuestions();
        qq= new Questions(0)
        console.log(qq)
        qq.displayQuestions();
    }
})

class Quiz {
    constructor(category, difficulty, number) {
        this.category = category;
        this.difficulty = difficulty;
        this.number = number;
        this.score = 0;
    }

    getApi() {
        return `https://opentdb.com/api.php?amount=${this.number}&category=${this.category}&difficulty=${this.difficulty}`
    }
    async getAllQuestions(){
        try {
            var result =await fetch(this.getApi());
            var final =await result.json();
            questions = final.results;
            console.log(questions)
            return questions;
        } catch (error) {
            questions_container.innerHTML=`
                <div class="game-card error-card">
                <div class="error-icon">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                </div>
                <h3 class="error-title">Oops! Something went wrong</h3>
                <p class="error-message">Failed to load questions. Please try again.</p>
                <button class="btn-play retry-btn" onclick="window.location.reload();">
                    <i class="fa-solid fa-rotate-right"></i> Try Again
                </button>
                </div>
            `;
            return [];
        }
    }
    displayResult(){
        isQuestionActive=false;
        updateLeaderboard(playerName.value?playerName.value:"player",(currentQuiz.score/questions.length)*100);
        const leaderboard  =JSON.parse(localStorage.getItem("leaderboard"));
        questions_container.innerHTML=
        `
            <div class="game-card results-card">
                <h2 class="results-title">Quiz Complete!</h2>
                <p class="results-score-display">${this.score}/${questions.length}</p>
                <p class="results-percentage">${(this.score/questions.length)*100}% Accuracy</p>
                
                <div class="new-record-badge">
                    <i class="fa-solid fa-star"></i> New High Score!
                </div>
                
                <div class="leaderboard">
                    <h4 class="leaderboard-title">
                    <i class="fa-solid fa-trophy"></i> Leaderboard
                    </h4>
                    <ul class="leaderboard-list">
                    ${leaderboard.map((ele,index)=>{
                        return `
                            <li class="leaderboard-item gold">
                                <span class="leaderboard-rank">#${index+1}</span>
                                <span class="leaderboard-name">${ele.name}</span>
                                <span class="leaderboard-score">${(ele.score)}%</span>
                            </li>

                        `
                    })}
                    </ul>
                </div>
                
                <div class="action-buttons">
                    <button class="btn-restart" onclick="window.location.reload();">
                    <i class="fa-solid fa-rotate-right"></i> Play Again
                    </button>
                </div>
                </div>
        `
    }


}

class Questions{
    constructor(index){
        this.index=index;
        this.category=questions[index].category;
        this.correct_answer=questions[index].correct_answer;
        this.difficulty=questions[index].difficulty;
        this.incorrect_answers=questions[index].incorrect_answers;
        this.question=questions[index].question;
        this.type=questions[index].type;
        this.isAnswered =false;
        this.allMyAnswers=this.getAllAnswers();
        this.timer = null;
        this.timeLeft = 15;
        this.timeUpMessage = null;
    }
    getAllAnswers(){
        var allAnswers=[this.correct_answer,...this.incorrect_answers];
        allAnswers.sort();
        return allAnswers;
    }
    displayQuestions(){
        isQuestionActive = true;
        this.startTimer();
        questions_container.innerHTML=`
            <div class="game-card question-card">
            
                <div class="xp-bar-container">
                    <div class="xp-bar-header">
                    <span class="xp-label"><i class="fa-solid fa-bolt"></i> Progress</span>
                    <span class="xp-value">Question ${this.index+1}/${questions.length}</span>
                    </div>
                    <div class="xp-bar">
                    <div class="xp-bar-fill" style="width: ${( (this.index + 1) / questions.length) *100}%"></div>
                    </div>
                </div>

                <div class="stats-row">
                    <div class="stat-badge category">
                    <i class="fa-solid fa-bookmark"></i>
                    <span>${this.category}</span>
                    </div>
                    <div class="stat-badge difficulty easy">
                    <i class="fa-solid fa-face-smile"></i>
                    <span>${this.difficulty}</span>
                    </div>
                    <div class="stat-badge timer">
                    <i class="fa-solid fa-stopwatch"></i>
                    <span class="timer-value">15</span>s
                    </div>
                    <div class="stat-badge counter">
                    <i class="fa-solid fa-gamepad"></i>
                    <span>${this.index+1}/${questions.length}</span>
                    </div>
                </div>

                <h2 class="question-text">${this.question}</h2>

                <div class="answers-grid">
                ${this.allMyAnswers.map((li,index)=>{
                    return `
                        <button class="answer-btn" data-answer="${li}">
                            <span class="answer-key">${index+1}</span>
                            <span class="answer-text">${li}</span>
                        </button>
                    `
                }).toString().replaceAll(",","")}
                </div>

                <p class="keyboard-hint">
                    <i class="fa-regular fa-keyboard"></i> Press 1-${this.getAllAnswers().length} to select
                </p>
                <div class="time-up-message hidden">
                    <i class="fa-solid fa-clock"></i> TIME'S UP!
                </div>

                <div class="score-panel">
                    <div class="score-item">
                    <div class="score-item-label">Score</div>
                    <div class="score-item-value">${currentQuiz.score}</div>
                    </div>
                </div>
            </div>
        `;
        this.time_up_message=document.querySelector(".time-up-message")

        this.checkChoice();

    }
    checkChoice(){
        const allChoices = document.querySelectorAll(".answer-btn");
        allChoices.forEach(btn => {
            btn.addEventListener("click", (e) => {
                clearInterval(this.timer);
                const answerText = btn.querySelector(".answer-text").textContent;
                if(!this.isAnswered){
                    this.isAnswered=true;
                    if(answerText.trim()===this.correct_answer.trim()){
                        e.currentTarget.classList.add("correct")
                        correctSound.currentTime = 0;
                        correctSound.play();
                        currentQuiz.score++;
                    }else{
                        e.currentTarget.classList.add("wrong");
                        correctSound.currentTime = 0;
                        wrongSound.play();
                        allChoices.forEach(choice => {
                            const text = choice.querySelector(".answer-text").textContent;
                            if (text.trim() === this.correct_answer.trim()) {
                                choice.classList.add("correct");
                            }
                        });
                    }
                }
                this.nextQuestion();

                
            });
        });
    }
    nextQuestion(){
        this.index++;
        setTimeout(() => {
            if(this.index<questions.length){
                var newQuestion =new Questions(this.index)
                newQuestion.displayQuestions();
            }else{
                currentQuiz.displayResult();
            }
        }, 2000);
    }
    startTimer() {
        this.timeLeft = 15; 
        this.timer = setInterval(() => {
            this.timeLeft--;
            const timerElement = document.querySelector(".timer-value");
            const timerDiv = document.querySelector(".timer");
            
            if(timerElement) timerElement.textContent = this.timeLeft;
            if(this.timeLeft==5){
                timerDiv.classList.add("warning");
                countDown.currentTime = 0;
                countDown.play();
            }

            if (this.timeLeft === 0) {
                this.time_up_message.classList.remove("hidden")
                clearInterval(this.timer);

                if (!this.isAnswered) {
                    this.isAnswered = true;
                    const allChoices = document.querySelectorAll(".answer-btn");
                    allChoices.forEach(choice => {
                        const text = choice.querySelector(".answer-text").textContent;
                        if (text.trim() === this.correct_answer.trim()) {
                            choice.classList.add("correct");
                        }
                    });
                    setTimeout(() => {
                        this.nextQuestion();
                    }, 2000);
                }
            }
        }, 1000);
    }
    handleKeyPress(e) {
        const key = e.key; 
        const allChoices = document.querySelectorAll(".answer-btn"); 
        if (!allChoices.length) return; 
        let index=-1;
        if(["1","2","3","4"].includes(key)){
            index = parseInt(key) - 1;
        }
        if(index >= 0 && index < allChoices.length){
            allChoices[index].click();
        }
    }
}






