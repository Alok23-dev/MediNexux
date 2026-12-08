import React, { useState } from "react";
import { Building2, Compass, ExternalLink, MapPin, Navigation, Search, Star, Stethoscope } from "lucide-react";
import { Link } from "react-router-dom";

const HOSPITAL_DIRECTORY = {
  "Delhi NCR": [
    {
      name: "Medanta - The Medicity, Gurugram",
      rating: 4.8,
      address: "CH Baktawar Singh Rd, Sector 38, Gurugram, Haryana",
      mapQuery: "Medanta+The+Medicity+Gurugram",
      specialties: ["Cardiology", "Neurology", "Hepatology", "Kidney Transplant"],
      doctors: [
        { name: "Dr. Naresh Trehan", field: "Cardiology & Cardiac Surgery", exp: "40+ yrs", timing: "10:00 AM - 2:00 PM" },
        { name: "Dr. R.R. Kasliwal", field: "Clinical & Preventive Cardiology", exp: "35+ yrs", timing: "11:00 AM - 4:00 PM" },
        { name: "Dr. A.S. Soin", field: "Hepatology & Liver Care", exp: "30+ yrs", timing: "9:30 AM - 1:30 PM" },
        { name: "Dr. Vijay Kher", field: "Nephrology & Kidney Care", exp: "35+ yrs", timing: "10:30 AM - 3:00 PM" },
      ],
    },
    {
      name: "AIIMS (All India Institute of Medical Sciences), New Delhi",
      rating: 4.9,
      address: "Sri Aurobindo Marg, Ansari Nagar, New Delhi",
      mapQuery: "AIIMS+New+Delhi",
      specialties: ["Cardiology", "Endocrinology", "Neurology", "Nephrology"],
      doctors: [
        { name: "Dr. Nitish Naik", field: "Cardiology", exp: "25+ yrs", timing: "9:00 AM - 1:00 PM" },
        { name: "Dr. Nikhil Tandon", field: "Endocrinology & Diabetes", exp: "28+ yrs", timing: "10:00 AM - 2:00 PM" },
        { name: "Dr. M.V. Padma Srivastava", field: "Neurology & Stroke", exp: "30+ yrs", timing: "9:30 AM - 1:30 PM" },
      ],
    },
    {
      name: "Max Super Speciality Hospital, Saket",
      rating: 4.7,
      address: "1, 2, Press Enclave Marg, Saket, New Delhi",
      mapQuery: "Max+Super+Speciality+Hospital+Saket+Delhi",
      specialties: ["Cardiac Sciences", "Diabetes", "Liver Care", "Neurosciences"],
      doctors: [
        { name: "Dr. Balbir Singh", field: "Cardiology", exp: "28+ yrs", timing: "10:00 AM - 3:00 PM" },
        { name: "Dr. Ambrish Mithal", field: "Endocrinology & Diabetes", exp: "32+ yrs", timing: "11:00 AM - 4:00 PM" },
        { name: "Dr. Sanjiv Saigal", field: "Hepatology & Liver Care", exp: "24+ yrs", timing: "10:00 AM - 2:00 PM" },
      ],
    },
  ],
  "Lucknow": [
    {
      name: "Medanta Hospital, Lucknow",
      rating: 4.8,
      address: "Sector-A, Pocket-1, Sushant Golf City, Amar Shaheed Path, Lucknow",
      mapQuery: "Medanta+Hospital+Lucknow",
      specialties: ["Cardiology", "Neurology", "Hepatology", "Nephrology", "Endocrinology"],
      doctors: [
        { name: "Dr. Rakesh Kapoor", field: "Urology & Kidney Transplant", exp: "32+ yrs", timing: "10:00 AM - 2:00 PM" },
        { name: "Dr. Praveen Kumar", field: "Cardiology & Heart Care", exp: "22+ yrs", timing: "10:30 AM - 3:30 PM" },
        { name: "Dr. A.K. Thacker", field: "Neurology & Stroke Specialist", exp: "30+ yrs", timing: "11:00 AM - 3:00 PM" },
        { name: "Dr. Abhai Verma", field: "Gastroenterology & Liver Care", exp: "20+ yrs", timing: "9:30 AM - 2:00 PM" },
      ],
    },
    {
      name: "SGPGI (Sanjay Gandhi Postgraduate Institute), Lucknow",
      rating: 4.8,
      address: "Raebareli Rd, Haibat Mau Mawaiya, Lucknow, Uttar Pradesh",
      mapQuery: "SGPGI+Lucknow",
      specialties: ["Endocrinology", "Nephrology", "Gastroenterology", "Cardiology"],
      doctors: [
        { name: "Dr. Sushil Gupta", field: "Endocrinology & Diabetes", exp: "26+ yrs", timing: "9:00 AM - 1:00 PM" },
        { name: "Dr. Narayan Prasad", field: "Nephrology & Kidney Care", exp: "24+ yrs", timing: "9:30 AM - 1:30 PM" },
        { name: "Dr. Sudeep Kumar", field: "Cardiology", exp: "22+ yrs", timing: "10:00 AM - 2:00 PM" },
      ],
    },
    {
      name: "Apollomedics Super Speciality Hospital, Lucknow",
      rating: 4.7,
      address: "KBC 31, Kanpur - Lucknow Rd, Sector B, Bargawan, Lucknow",
      mapQuery: "Apollomedics+Super+Speciality+Hospital+Lucknow",
      specialties: ["Cardiac Care", "Stroke Unit", "Diabetes", "Critical Care"],
      doctors: [
        { name: "Dr. Gautam Swaroop", field: "Interventional Cardiology", exp: "18+ yrs", timing: "10:00 AM - 4:00 PM" },
        { name: "Dr. Sunil Kumar Singh", field: "Neurosurgery & Stroke", exp: "20+ yrs", timing: "11:00 AM - 3:00 PM" },
        { name: "Dr. Amit Gupta", field: "Nephrology & Dialysis", exp: "16+ yrs", timing: "10:00 AM - 2:00 PM" },
      ],
    },
  ],
  "Mumbai": [
    {
      name: "Kokilaben Dhirubhai Ambani Hospital, Mumbai",
      rating: 4.8,
      address: "Rao Saheb Achutrao Patwardhan Marg, Four Bungalows, Andheri West, Mumbai",
      mapQuery: "Kokilaben+Dhirubhai+Ambani+Hospital+Mumbai",
      specialties: ["Cardiology", "Neurology", "Liver Transplant", "Diabetes"],
      doctors: [
        { name: "Dr. Jamshed Dalal", field: "Cardiology", exp: "35+ yrs", timing: "10:00 AM - 3:00 PM" },
        { name: "Dr. Joy Desai", field: "Neurology & Stroke", exp: "28+ yrs", timing: "11:00 AM - 4:00 PM" },
        { name: "Dr. Sharad Shah", field: "Nephrology", exp: "30+ yrs", timing: "10:00 AM - 2:00 PM" },
      ],
    },
    {
      name: "Lilavati Hospital & Research Centre, Mumbai",
      rating: 4.7,
      address: "A-791, Bandra Reclamation, Bandra West, Mumbai",
      mapQuery: "Lilavati+Hospital+Mumbai",
      specialties: ["Heart Care", "Endocrinology", "Hepatology"],
      doctors: [
        { name: "Dr. Shashank Joshi", field: "Endocrinology & Diabetes", exp: "28+ yrs", timing: "10:30 AM - 2:30 PM" },
        { name: "Dr. Nitin Gokhale", field: "Cardiology", exp: "24+ yrs", timing: "11:00 AM - 3:00 PM" },
      ],
    },
  ],
  "Bengaluru": [
    {
      name: "Manipal Hospital, Old Airport Road, Bengaluru",
      rating: 4.8,
      address: "98, HAL Old Airport Rd, Bengaluru, Karnataka",
      mapQuery: "Manipal+Hospital+Old+Airport+Road+Bengaluru",
      specialties: ["Cardiology", "Nephrology", "Hepatology", "Neurology"],
      doctors: [
        { name: "Dr. Ranjan Shetty", field: "Cardiology", exp: "25+ yrs", timing: "10:00 AM - 3:00 PM" },
        { name: "Dr. H. Sudarshan Ballal", field: "Nephrology & Kidney Care", exp: "35+ yrs", timing: "9:30 AM - 1:30 PM" },
      ],
    },
    {
      name: "Narayana Health City (NH), Bengaluru",
      rating: 4.8,
      address: "258/A, Bommasandra Industrial Area, Hosur Rd, Bengaluru",
      mapQuery: "Narayana+Health+City+Bengaluru",
      specialties: ["Cardiac Surgery", "Diabetes", "Liver & Kidney"],
      doctors: [
        { name: "Dr. Devi Prasad Shetty", field: "Cardiac Surgery & Heart Care", exp: "38+ yrs", timing: "10:00 AM - 2:00 PM" },
        { name: "Dr. Bagirath Raghuraman", field: "Cardiology", exp: "20+ yrs", timing: "11:00 AM - 4:00 PM" },
      ],
    },
  ],
};

export default function NearbyHospitalsPage() {
  const [cityInput, setCityInput] = useState("Delhi NCR");
  const [selectedCity, setSelectedCity] = useState("Delhi NCR");
  const [specialtyFilter, setSpecialtyFilter] = useState("All");
  const [gpsStatus, setGpsStatus] = useState("");
  const [mapQuery, setMapQuery] = useState("best+hospitals+in+Delhi+NCR");

  const cities = Object.keys(HOSPITAL_DIRECTORY);

  const handleCitySelect = (city) => {
    setCityInput(city);
    setSelectedCity(city);
    setMapQuery(`best+hospitals+in+${encodeURIComponent(city)}`);
    setGpsStatus("");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const q = cityInput.trim();
    if (!q) return;
    const matched = cities.find(
      (c) => c.toLowerCase().includes(q.toLowerCase()) || q.toLowerCase().includes(c.toLowerCase())
    );
    setSelectedCity(matched || "Custom");
    setMapQuery(`best+hospitals+and+doctors+in+${encodeURIComponent(q)}`);
    setGpsStatus("");
  };

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      setGpsStatus("GPS not supported in this browser. Please type your city above.");
      return;
    }
    setGpsStatus("Detecting your current location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setMapQuery(`hospitals+near+${latitude},${longitude}`);
        setGpsStatus(`Location detected (${latitude.toFixed(3)}, ${longitude.toFixed(3)}) — showing nearby hospitals on Google Maps.`);
      },
      () => {
        setGpsStatus("Location permission denied. Showing Delhi NCR default hospitals.");
      }
    );
  };

  const hospitals = HOSPITAL_DIRECTORY[selectedCity] || [];
  const filteredHospitals =
    specialtyFilter === "All"
      ? hospitals
      : hospitals.filter(
          (h) =>
            h.specialties.some((s) => s.toLowerCase().includes(specialtyFilter.toLowerCase())) ||
            h.doctors.some((d) => d.field.toLowerCase().includes(specialtyFilter.toLowerCase()))
        );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Best Hospitals &amp; Doctors Near You</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Search any city (like Delhi NCR, Lucknow, Mumbai, Bengaluru) or use GPS to find top hospitals, Google Maps location, and specialist doctors.
          </p>
        </div>
        <button
          onClick={handleUseGPS}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-sm transition"
        >
          <Navigation className="w-4 h-4" /> Use My GPS Location
        </button>
      </div>

      {/* Search & Quick City Selector */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <MapPin className="w-4 h-4 text-teal-600 absolute left-3 top-3" />
            <input
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              placeholder="Enter city or area (e.g., Lucknow, Delhi NCR, Noida, Gurugram)..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>
          <select
            value={specialtyFilter}
            onChange={(e) => setSpecialtyFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
          >
            <option value="All">All Specialties</option>
            <option value="Cardiology">Cardiology (Heart)</option>
            <option value="Diabetes">Endocrinology (Diabetes)</option>
            <option value="Neurology">Neurology (Stroke)</option>
            <option value="Liver">Hepatology (Liver)</option>
            <option value="Kidney">Nephrology (Kidney)</option>
          </select>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" /> Find Hospitals
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500 font-medium">Quick Cities:</span>
          {cities.map((c) => (
            <button
              key={c}
              onClick={() => handleCitySelect(c)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                selectedCity === c
                  ? "bg-teal-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-teal-50"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {gpsStatus && (
          <p className="text-xs text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/50 px-3 py-2 rounded-lg">
            {gpsStatus}
          </p>
        )}
      </div>

      {/* Live Google Map Embed */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Compass className="w-4 h-4 text-teal-600" /> Google Maps View — {cityInput}
          </h3>
          <a
            href={`https://www.google.com/maps/search/${mapQuery}`}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-semibold text-teal-600 hover:underline inline-flex items-center gap-1"
          >
            Open Full Google Maps <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
        <div className="w-full h-72 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100">
          <iframe
            title="Google Maps Hospital Finder"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            loading="lazy"
            src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=12&ie=UTF8&iwloc=&output=embed`}
          />
        </div>
      </div>

      {/* Top Hospitals & Best Doctors Inside Each */}
      {filteredHospitals.length > 0 ? (
        <div className="space-y-4">
          <h3 className="text-lg font-bold tracking-tight flex items-center gap-2">
            <Building2 className="w-5 h-5 text-teal-600" /> Top Hospitals &amp; Specialist Doctors in {selectedCity}
          </h3>
          <div className="grid gap-5">
            {filteredHospitals.map((h) => (
              <div
                key={h.name}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-base font-bold text-teal-800 dark:text-teal-300">{h.name}</h4>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-bold">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> {h.rating}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">{h.address}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {h.specialties.map((s) => (
                        <span
                          key={s}
                          className="text-[11px] px-2 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 font-medium"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => setMapQuery(h.mapQuery)}
                    className="px-3 py-1.5 rounded-xl border border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300 text-xs font-semibold hover:bg-teal-50 transition"
                  >
                    Pin on Map
                  </button>
                </div>

                {/* Doctors inside this hospital */}
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                    Best Specialist Doctors at {h.name.split(",")[0]}
                  </p>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {h.doctors.map((doc) => (
                      <div
                        key={doc.name}
                        className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 p-3 space-y-1.5"
                      >
                        <p className="font-bold text-xs flex items-center gap-1.5">
                          <Stethoscope className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                          {doc.name}
                        </p>
                        <p className="text-[11px] font-semibold text-teal-700 dark:text-teal-400">
                          {doc.field}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Exp: {doc.exp} • {doc.timing}
                        </p>
                        <Link
                          to="/appointments"
                          className="inline-block text-[11px] font-semibold text-sky-600 hover:underline pt-1"
                        >
                          Book Appointment →
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center text-sm text-slate-500">
          Showing live Google Maps results above for <strong>{cityInput}</strong>. Select a quick city (Delhi NCR, Lucknow, Mumbai, Bengaluru) to view our curated hospital &amp; specialist doctor directory.
        </div>
      )}
    </div>
  );
}
