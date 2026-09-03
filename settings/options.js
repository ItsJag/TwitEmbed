async function saveOptions(e) {
    e.preventDefault();
    await browser.storage.sync.set({
        embedLink: document.querySelector("#embedLink").value,
        showButtons: document.querySelector("#LinkButton").checked

    });
    document.getElementById("alert").style.visibility = 'visible';
    setTimeout(() => {
        document.getElementById("alert").style.visibility = 'hidden';
    }, 2000);
    
}

async function restoreOptions() {
    try {
        document.getElementById("alert").style.visibility = 'hidden';
        let embedResult = await browser.storage.sync.get("embedLink");
        document.querySelector("#embedLink").value = embedResult.embedLink || "vxtwitter";
        let buttonResult = await browser.storage.sync.get("showButtons");
        document.querySelector("#LinkButton").checked = buttonResult.showButtons || false;
    } catch (error) {
        console.error(error);
    }
}
//Declaring browser as var for chrome compatibility
var browser = browser || chrome;
document.addEventListener("DOMContentLoaded", restoreOptions);
document.querySelector("form").addEventListener("submit", saveOptions);