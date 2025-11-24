// Start the code first by extraacting the element using attribute

const weatherbtn = document.querySelector("[your-weatherbtn]");
const searchbtn = document.querySelector("[search-weatherbtn]");
const location1 = document.querySelector("[location]");
const sky1 = document.querySelector("[sky]");
const sky_img = document.querySelector("[sky-img]");
const temperature = document.querySelector("[temperature]");
const humiditynum1 = document.querySelector("[humiditynum]");
const windspeednum1 = document.querySelector("[windspeednum]");
const cloudsnum1 = document.querySelector("[cloudsnum]");
const search_city = document.querySelector("[search-city]");
const search_button = document.querySelector("[search-button]");
const search_page1 = document.querySelector("[search_page]");
const lower_container = document.querySelector("[lower-container]");
const city_error = document.querySelector("[city-error]");
const errormsg = document.querySelector("[errormsg]");


const accesslocation = document.querySelector("[accesslocation]");
// const data_grantAccess = document.querySelector("[data_grantAccess]");  // it was usee when i click on grant access it should allow the location access

// loader
const loader = document.querySelector("[loader]")


//CHECK IF COORDINATES ALREADY present in session storage
function getFromSessionStorage() {
    const localCoordinates = sessionStorage.getItem("user-coordinates");

    if (!localCoordinates) {
        // show location access UI
        accesslocation.classList.remove("hidelocationaccess");
        return;
    }

    // coordinates found → use them
    const coordinates = JSON.parse(localCoordinates);
    const { lat, lon } = coordinates; 

    getWeatherByCoords(lat, lon);
}

//get curr location
function getCurrLocWeather() {
    
    // getweatherwithcity("Borivali");

    // For using curr location of u uncomment lower and comment upper part

     if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(showPosition);
    } else {
        // fallback if geolocation not supported
        getweatherwithcity("Malad");
    }

    function showPosition(position) {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        // Store in session storage properly
        sessionStorage.setItem(
            "user-coordinates",
            JSON.stringify({ lat: latitude, lon: longitude })
        );

        // Hide access screen and show loader
        accesslocation.classList.add("hidelocationaccess");
        loader.classList.add("showloader");

        // Call Weather API
        getWeatherByCoords(latitude, longitude);
    }
}


async function getWeatherByCoords(lat, lon) {
    try {
        let weatherurl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=weather_code&current=temperature_2m,relative_humidity_2m,wind_speed_10m,cloud_cover`;



        const weatherRes = await fetch(weatherurl);

        if (!weatherRes.ok) {
            throw new Error("Failed to fetch data Correct City name.");
        }
        const weatherData = await weatherRes.json();

        // Step 3: Validate data
        if (!weatherData || !weatherData.current) {
            throw new Error("Weather data missing");
        }

        loader.classList.remove("showloader");
        lower_container.classList.remove("disablelower_container");

        const c = weatherData.current;
        ShowWeather(c.weather_code, c.cloud_cover, c.wind_speed_10m, c.temperature_2m, c.relative_humidity_2m);


    } catch (error) {
        loader.classList.remove("showloader");
        console.log(error);
    }

}


// show data in UI 
async function ShowWeather(weathercodei, cloudcoveri, windspeedi, temperaturei, humidityi) {

    const weatherTypes = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Depositing rime fog",
        51: "Light drizzle",
        61: "Rain",
        71: "Snow",
        80: "Rain showers",
        95: "Thunderstorm",
    };
    const weatherTypesimg = {
        0: "☀️",
        1: "🌤️",
        2: "⛅",
        3: "☁️",
        45: "🌫️",
        48: "🌫️",
        51: "🌦️",
        61: "🌧️",
        71: "❄️",
        80: "🌦️",
        95: "⛈️",
    };


    sky1.innerHTML = weatherTypes[weathercodei]
    sky_img.innerHTML = weatherTypesimg[weathercodei] || "🌍";
    cloudsnum1.innerText = cloudcoveri + "%";
    windspeednum1.innerText = windspeedi + "m/s";
    temperature.innerText = temperaturei + "°C";
    humiditynum1.innerText = humidityi + "%";
}



// clear data 
function clearWeatherData() {
    location1.innerText = "N/A";
    sky1.innerText = "";
    sky_img.innerText = "❌";
    cloudsnum1.innerText = "--";
    windspeednum1.innerText = "--";
    temperature.innerText = "--";
    humiditynum1.innerText = "--";
}


// api function which will take city name and give us the data

async function getweatherwithcity(city) {
    try {
        loader.classList.add("showloader");
        lower_container.classList.add("disablelower_container");


        const cityurl = `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`;
        const cityRes = await fetch(cityurl);
        if (!cityRes.ok) throw new Error(`Failed to fetch Data for coordinates`);

        const cityData = await cityRes.json();
        if (!cityData.results || cityData.results.length == 0) {
            clearWeatherData();
            throw new Error(`City "${city}" not found`);
        }

        city = cityData.results[0].name;
        location1.innerText = city;

        let lat = cityData.results[0].latitude;
        let lon = cityData.results[0].longitude;


        // console.log(`Latitude: ${lat}, Longitude: ${lon}`);
        await getWeatherByCoords(lat, lon);

        search_city.value = ""; // clear only if valid

    }
    catch (error) {
        //🧹 Also clear weather data so old data (Borivali) is not visible
        clearWeatherData();
        // 🧯 Step 4: Graceful error handling   
        city_error.classList.add("showcity_error");
        errormsg.innerText = `Failed to fetch data Please Correct City name.`;


    } finally {
        loader.classList.remove("showloader");
        lower_container.classList.remove("disablelower_container");
    }

}


// initial view of page with default location borivali
window.addEventListener("load", () => {
    lower_container.classList.add("disablelower_container");
    city_error.classList.remove("showcity_error");
    weatherbtn.classList.add("activeweatherbtn");
    search_page1.classList.add("disablesearch_page1");
    getCurrLocWeather();

});

//After clicking your weather button 

weatherbtn.addEventListener("click", () => {
    loader.classList.add("showloader");
    lower_container.classList.add("disablelower_container");
    city_error.classList.remove("showcity_error");
    getCurrLocWeather();
    weatherbtn.classList.add("activeweatherbtn");
    searchbtn.classList.remove("activesearchbtn");
    search_page1.classList.add("disablesearch_page1")


});


//after click on searchbutton go on search page 
searchbtn.addEventListener("click", () => {
    accesslocation.classList.add("hidelocationaccess")
    weatherbtn.classList.remove("activeweatherbtn");
    searchbtn.classList.add("activesearchbtn");
    lower_container.classList.add("disablelower_container");
    search_page1.classList.remove("disablesearch_page1");
})

// for pressing enter key in keyboard
search_city.addEventListener("keyup", (e) => {
    if (e.key === "Enter") {
        search_button.click();
        // search_city.value = ""; // clear after pressing Enter commented coz added in getcoor function if wrong user can correct the city
    }
});


// adding event listener

search_button.addEventListener("click", () => {
    const city = search_city.value.trim();

    // Empty input check
    if (!city) {
        clearWeatherData();
        city_error.classList.add("showcity_error");
        errormsg.innerText = "Please enter a city name";
        return;
    }

    // and show weather result and hide error if city is correct
    city_error.classList.remove("showcity_error");
    lower_container.classList.remove("disablelower_container");


    // Fetch entered city data
    getweatherwithcity(city);

    // ⬅️ CLEAR INPUT AFTER SEARCH 
    // search_city.value = ""; // if we write only here it get empty as soon as we click button it wont wait till data come
});








