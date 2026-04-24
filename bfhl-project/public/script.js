async function submitData() {
    const input = document.getElementById("inputBox").value;
  
    const arr = input
      .replace(/"/g, '')
      .replace(/'/g, '')
      .split(",")
      .map(x => x.trim())
      .filter(x => x);
  
    const resultBox = document.getElementById("result");
  
    resultBox.textContent = "Loading...";
  
    try {
      const res = await fetch("/bfhl", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          data: arr
        })
      });
  
      const data = await res.json();
  
      resultBox.textContent = JSON.stringify(data, null, 2);
    } catch (error) {
      resultBox.textContent = "Error connecting to API";
    }
  }

document.getElementById("inputBox").addEventListener("keydown", function(e) {
  if (e.key === "Enter") {
    e.preventDefault();
    submitData();
  }
});