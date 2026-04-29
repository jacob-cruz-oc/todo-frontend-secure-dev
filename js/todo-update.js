var token = localStorage.getItem("token");
if (token == null || token == "null") {
    window.location.assign("todo-login.html");
}

let listId = urlParam("listId");
let encodedListName = urlParam("listName");
let listName = decodeURIComponent(encodedListName);

const ITEM_STATE_IN_PROGRESS = "in-progress";
const ITEM_STATE_COMPLETE = "complete";
const ITEM_STATE_CANCELED = "canceled";

helloMessage();

function urlParam(name) {
    var results = new RegExp("[\?&]" + name + "=([^&#]*)").exec(
        window.location.href
    );
    if (results == null) {
        return null;
    } else {
        return results[1] || 0;
    }
}

function helloMessage() {
    var xmlhttp = new XMLHttpRequest();
    xmlhttp.onreadystatechange = function () {
        if (this.readyState === 4 && this.status === 200) {
            var user = JSON.parse(this.responseText).user;
            document.getElementById("user-message").innerHTML =
                "Hi, " + user.firstName + " " + user.lastName +
                " (<a href='todo-login.html' onclick='logout()'>Logout</a>)";
        } else if (this.readyState === 4) {
            console.log("Error " + this.statusText);
            console.log("incoming Text " + this.responseText);
        }
    };
    xmlhttp.open("GET", "/todoapi/users", true);
    xmlhttp.setRequestHeader("Authorization", "Bearer " + token);
    xmlhttp.send();
}

function logout() {
    localStorage.setItem("token", null);
}

function updateList() {

    let listName = document.getElementById("listName").value;

    let data = JSON.stringify({
        "name": listName
    });

    var xmlhttp = new XMLHttpRequest();
    xmlhttp.onreadystatechange = function () {
        if (xmlhttp.readyState === 4 && xmlhttp.status === 200) {
            console.log("Update success ");
            window.location.assign("todo-lists.html");
        } else if (xmlhttp.readyState === 4) {
            console.log("Update error " + this.statusText);
            console.log("incoming Text " + this.responseText);
        }
    };
    xmlhttp.open("PUT", "/todoapi/lists/" + listId, true);
    xmlhttp.setRequestHeader("Content-Type", "application/json");
    xmlhttp.setRequestHeader("Authorization", "Bearer " + localStorage.getItem("token"));
    xmlhttp.send(data);

}

function deleteList() {
    var xmlhttp = new XMLHttpRequest();
    xmlhttp.onreadystatechange = function () {
        if (xmlhttp.readyState === 4 && xmlhttp.status === 200) {
            console.log("Delete success ");
            window.location.assign("todo-lists.html");
        } else if (xmlhttp.readyState === 4) {
            console.log("Delete error " + this.statusText);
            console.log("incoming Text " + this.responseText);
        }
    };
    xmlhttp.open("DELETE", "/todoapi/lists/" + listId, true);
    xmlhttp.setRequestHeader("Authorization", "Bearer " + localStorage.getItem("token"));
    xmlhttp.send();
}

function goToLists() {
    window.location.assign("todo-lists.html");
}

function saveListItemAtIndex(index) {
    //Collections of data inputs
    let itemNameInputs = document.querySelectorAll("input[name='itemName']");
    let itemDescriptionInputs = document.querySelectorAll("input[name='itemDescription']");
    let itemStateInputs = document.querySelectorAll("select[name='itemState']");
    let itemIdInputs = document.querySelectorAll("input[name='itemId']");

    //Data value for item at index
    let itemId = itemIdInputs[index].value;
    let itemName = itemNameInputs[index].value;
    let itemDescription = itemDescriptionInputs[index].value;
    let itemState = itemStateInputs[index].value;

    let jsonData = JSON.stringify({
        "name": itemName,
        "description": itemDescription,
        "state": itemState
    });

    //Create HTTP request and send data to overwrite item at index
    xmlhttp = new XMLHttpRequest();

    xmlhttp.onreadystatechange = function () {
        if (xmlhttp.readyState === 4 && xmlhttp.status === 200) {
            console.log("Save success");
            displayListItemTable();
        } else if (xmlhttp.readyState === 4) {
            console.log("Error status: " + this.statusText);
            console.log("Error response text: " + this.responseText);
        }
    }

    xmlhttp.open("PUT", "/todoapi/lists/" + listId + "/items/" + itemId, true);
    xmlhttp.setRequestHeader("Content-Type", "application/json");
    xmlhttp.send(jsonData);
}

function deleteListItemAtIndex(index) {
    //Collections of data inputs
    let itemIdInputs = document.querySelectorAll("input[name='itemId']");

    //Data value for item at index
    let itemId = itemIdInputs[index].value;

    //Create HTTP request and send data to overwrite item at index
    xmlhttp = new XMLHttpRequest();

    xmlhttp.onreadystatechange = function () {
        if (xmlhttp.readyState === 4 && xmlhttp.status === 200) {
            console.log("Delete success");
            displayListItemTable();
        } else if (xmlhttp.readyState === 4) {
            console.log("Error status: " + this.statusText);
            console.log("Error response text: " + this.responseText);
        }
    }

    xmlhttp.open("DELETE", "/todoapi/lists/" + listId + "/items/" + itemId, true);
    xmlhttp.send();
}


function updateStateForItemAtIndex(index) {

    let itemIdInputs = document.querySelectorAll("input[name='itemId']");
    let itemCheckBoxInputs = document.querySelectorAll("input[name='itemCheckbox']");

    let itemId = itemIdInputs[index].value;
    let itemState = (itemCheckBoxInputs[index].checked) ? ITEM_STATE_COMPLETE : ITEM_STATE_IN_PROGRESS;

    let jsonData = JSON.stringify({
        "state": itemState
    });

    //Create HTTP request and send data to overwrite item at index
    xmlhttp = new XMLHttpRequest();

    xmlhttp.onreadystatechange = function () {
        if (xmlhttp.readyState === 4 && xmlhttp.status === 200) {
            console.log("updated state successfully");

            let itemStateInputs = document.querySelectorAll("select[name='itemState']");
            itemStateInputs[index].value = itemState;

        } else if (xmlhttp.readyState === 4) {
            console.log("Error status: " + this.statusText);
            console.log("Error response text: " + this.responseText);
        }
    }

    xmlhttp.open("PUT", "/todoapi/lists/" + listId + "/items/" + itemId, true);
    xmlhttp.setRequestHeader("Content-Type", "application/json");
    xmlhttp.send(jsonData);

}

function addListItemAtIndex(index) {
    //Collections of data inputs
    let itemNameInputs = document.querySelectorAll("input[name='itemName']");
    let itemDescriptionInputs = document.querySelectorAll("input[name='itemDescription']");
    let itemStateInputs = document.querySelectorAll("select[name='itemState']");

    //Data value for item at index
    let itemName = itemNameInputs[index].value;
    let itemDescription = itemDescriptionInputs[index].value;
    let itemState = itemStateInputs[index].value;

    let jsonData = JSON.stringify({
        "name": itemName,
        "description": itemDescription,
        "state": itemState
    });

    //Create HTTP request and send data to overwrite item at index
    xmlhttp = new XMLHttpRequest();

    xmlhttp.onreadystatechange = function () {
        if (xmlhttp.readyState === 4 && xmlhttp.status === 201) {
            console.log("Item added successfully");
            displayListItemTable();
        } else if (xmlhttp.readyState === 4) {
            console.log("Error status: " + this.statusText);
            console.log("Error response text: " + this.responseText);
        }
    }

    xmlhttp.open("POST", "/todoapi/lists/" + listId + "/items", true);
    xmlhttp.setRequestHeader("Content-Type", "application/json");
    xmlhttp.send(jsonData);

}

function displayListItemTable() {

    let xmlhttp = new XMLHttpRequest();

    xmlhttp.onreadystatechange = function () {
        if (xmlhttp.readyState === 4 && xmlhttp.status === 200) {
            let response = JSON.parse(this.responseText);
            createListItemTable(response.items);
        }

    }

    xmlhttp.open("GET", "/todoapi/lists/" + listId + "/items", true);
    xmlhttp.send();

}

function createListItemTable(listItems) {

    console.log("listItems = ");
    console.log(listItems);

    let tableHTML = "<table class='center'>" +
        "<tr>" +
        "<th>Complete</th>" +
        "<th>Item Name</th>" +
        "<th>Description</th>" +
        "<th>State</th>" +
        "<th>Action</th>" +
        "</tr>";

    let isChecked = "";

    for (let i = 0; i < listItems.length; i++) {
        let listItem = listItems[i];

        isChecked = (listItem.state === ITEM_STATE_COMPLETE) ? "checked" : "";

        tableHTML += "<tr>" +
            "<td><input type='checkbox' name='itemCheckbox' onclick='updateStateForItemAtIndex(" + i + ")' " + isChecked + "></td>" +
            "<td><input type='text' name='itemName' value='" + listItem.name + "'></td>" +
            "<td><input type='text' name='itemDescription' value='" + listItem.description + "'></td>" +
            "<td><select name='itemState'>" +
            "<option value='" + ITEM_STATE_IN_PROGRESS + "' " + (listItem.state === ITEM_STATE_IN_PROGRESS ? "selected" : "") + ">in-progress</option>" +
            "<option value='" + ITEM_STATE_COMPLETE + "' " + (listItem.state === ITEM_STATE_COMPLETE ? "selected" : "") + ">complete</option>" +
            "<option value='" + ITEM_STATE_CANCELED + "' " + (listItem.state === ITEM_STATE_CANCELED ? "selected" : "") + ">canceled</option>" +
            "</select></td>" +
            "<td>" +
            "<button onclick='saveListItemAtIndex(" + i + ")'>Save</button>" +
            "<button onclick='deleteListItemAtIndex(" + i + ")'>Delete</button>" +
            "<input type='hidden' name='itemId' value='" + listItem.id + "'>" +
            "</td>" +
            "</tr>";
    }

    tableHTML += "<tr>" +
        "<td><input type='checkbox' name='itemCheckbox' disabled></td>" +
        "<td><input type='text' name='itemName' value=''></td>" +
        "<td><input type='text' name='itemDescription' value=''></td>" +
        "<td><select name='itemState'>" +
        "<option value='" + ITEM_STATE_IN_PROGRESS + "'>in-progress</option>" +
        "<option value='" + ITEM_STATE_COMPLETE + "'>complete</option>" +
        "<option value='" + ITEM_STATE_CANCELED + "'>canceled</option>" +
        "</select></td>" +
        "<td>" +
        "<button onclick='addListItemAtIndex(" + listItems.length + ")'>Add</button>" +
        "</td>" +
        "</tr>";

    tableHTML += "</table>";

    document.getElementById("div-todo-list-item-table").innerHTML = tableHTML;
}

document.onreadystatechange = function () {
    if (document.readyState === "complete") {
        document.getElementById("listName").value = listName;
        displayListItemTable();
    }
};