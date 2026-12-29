// Creative Commons photos used in package listings require attribution.
// Add a row here whenever a package uses a Wikimedia Commons image.
const BY_SA_4 = ["CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"];
const commons = (file) => `https://commons.wikimedia.org/wiki/File:${file}`;

const CREDITS = [
  { photo: "Sixty Dome Mosque, Bagerhat", usedIn: "Bagerhat Mosque Trail", author: "Anup Sadi", license: BY_SA_4, source: commons("Sixty_Dome_Mosque_at_Bagerhat_(2).jpg") },
  { photo: "Khan Jahan Ali Mazar, Bagerhat", usedIn: "Bagerhat Mosque Trail", author: "Md.Mijanur Rahman1985", license: BY_SA_4, source: commons("Khan_jahan_ali_mazar_building.jpg") },
  { photo: "Bhimruli Floating Guava Market", usedIn: "Barisal Backwater Cruise", author: "Lonely Explorer", license: BY_SA_4, source: commons("Bhimruli_Floating_Guava_Market,_Jhalokathi,_Barisal.jpg") },
  { photo: "Chandranath Temple, Sitakunda", usedIn: "Chandranath Hill Trek", author: "Kazi Md. Jahirul Islam", license: BY_SA_4, source: commons("Chandranath_Temple_At_Sitakunda_(4).jpg") },
  { photo: "Govinda Bhita, Mahasthangarh", usedIn: "Historical Mahasthangarh Tour", author: "Dolon Prova", license: BY_SA_4, source: commons("Govinda_Bhita,_Mahasthangarh_(2).jpg") },
  { photo: "Kantajew Temple", usedIn: "Kantajew Terracotta Tour", author: "Ahammed Saad", license: BY_SA_4, source: commons("Kantajew_Temple_by_Ahammed_Saad_(2).jpg") },
  { photo: "Kantajew Temple, Dinajpur", usedIn: "Kantajew Terracotta Tour", author: "Richard Mortel", license: ["CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"], source: commons("Kantajew_Temple,_Dinajpur,_Bangladesh,_early_18th_century_(1).jpg") },
  { photo: "Sunset at Kuakata Sea Beach", usedIn: "Kuakata Sunset & Sunrise", author: "Yahya", license: BY_SA_4, source: commons("Sunsets_at_Kuakata_Sea_Beach.jpg") },
  { photo: "Ahsan Manzil, Dhaka", usedIn: "Old Dhaka Heritage Walk", author: "Mahbub Hossain Shaheed (mahosha)", license: BY_SA_4, source: commons("Ahsan_Manzil-Front_View.jpg") },
  { photo: "Shiva Temple, Puthia", usedIn: "Puthia Temple City", author: "Tanweer Morshed", license: BY_SA_4, source: commons("Shiva_temple_at_Puthia,_Rajshahi.JPG") },
  { photo: "Puthia Temple Complex", usedIn: "Puthia Temple City", author: "Kritzolina", license: BY_SA_4, source: commons("Puthia_Temple_complex_02.jpg") },
  { photo: "Folk Art and Craft Museum, Sonargaon", usedIn: "Sonargaon Artisan Escape", author: "Francisco Anzola", license: ["CC BY 2.0", "https://creativecommons.org/licenses/by/2.0"], source: commons("Sonargaon_Folk_Art_and_Craft_Museum_(31000427270).jpg") },
  { photo: "Jaflong, Sylhet", usedIn: "Sylhet Water & Stones", author: "Abdul Momin", license: BY_SA_4, source: commons("Jaflong_Sylhet.jpg") },
];

export default function Credits() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-extrabold">Photo credits</h1>
      <p className="mt-2 text-base-content/70">
        Some destination photos come from Wikimedia Commons and are used under Creative Commons
        licenses. Other photos are from Unsplash or provided by JR Tour & Travels.
      </p>
      <div className="mt-8 overflow-x-auto rounded-box border border-base-300 bg-base-100">
        <table className="table">
          <thead>
            <tr>
              <th>Photo</th>
              <th>Used in</th>
              <th>Author</th>
              <th>License</th>
            </tr>
          </thead>
          <tbody>
            {CREDITS.map(({ photo, usedIn, author, license: [name, url], source }) => (
              <tr key={source}>
                <td>
                  <a href={source} target="_blank" rel="noreferrer" className="link link-primary">{photo}</a>
                </td>
                <td className="text-base-content/70">{usedIn}</td>
                <td>{author}</td>
                <td>
                  <a href={url} target="_blank" rel="noreferrer" className="link">{name}</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
