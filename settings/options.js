function saveOptions(e) {
    e.preventDefault();
    browser.storage.sync.set({
        embedLink: document.querySelector("#embedLink").value,
    })
}

function restoreOptions() {
    function setCurrentChoice(result) {
        document.querySelector("#embedLink").value = result.embedLink || "vxtwitter"
    }

    function onError(error) {
        console.log(`Error: ${error}`)
    }
    
    let getting = browser.storage.sync.get("embedLink")
    getting.then(setCurrentChoice, onError)
}
//Declaring browser as var for chrome compatibility
var browser = browser || chrome
document.addEventListener("DOMContentLoaded", restoreOptions)
document.querySelector("form").addEventListener("submit", saveOptions)