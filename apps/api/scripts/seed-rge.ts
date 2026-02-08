import { createClient } from "@supabase/supabase-js";
import csv from "csv-parser";
import fs from "fs";
import path from "path";
import "dotenv/config";

const supabase = createClient(
	process.env.SUPABASE_URL!,
	process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

// __dirname n'est pas toujours dispo en ESM, on sécurise le chemin
const CSV_PATH = path.resolve(process.cwd(), "data/pros_rge.csv");

async function run() {
	const results: any[] = [];

	console.log("⏳ Lecture du fichier CSV...");

	fs.createReadStream(CSV_PATH)
		.pipe(csv())
		.on("data", (data) => {
			// On push les données en nettoyant les types
			results.push({
				siret: data.siret,
				nom_entreprise: data.nom_entreprise,
				adresse: data.adresse,
				code_postal: data.code_postal,
				commune: data.commune,
				latitude: data.latitude ? parseFloat(data.latitude) : null,
				longitude: data.longitude ? parseFloat(data.longitude) : null,
				telephone: data.telephone,
				email: data.email,
				site_internet: data.site_internet,
				code_qualification: data.code_qualification,
				nom_qualification: data.nom_qualification,
				url_qualification: data.url_qualification,
				nom_certificat: data.nom_certificat,
				domaine: data.domaine,
				meta_domaine: data.meta_domaine,
				organisme: data.organisme,
				particulier: data.particulier === "true" || data.particulier === "1",
				lien_date_debut: data.lien_date_debut || null,
				lien_date_fin: data.lien_date_fin || null,
			});
		})
		.on("end", async () => {
			console.log(`✅ CSV lu : ${results.length} lignes trouvées.`);

			const chunkSize = 500;
			for (let i = 0; i < results.length; i += chunkSize) {
				const chunk = results.slice(i, i + chunkSize);
				const { error } = await supabase.from("pros_rge").insert(chunk);

				if (error) {
					console.error(`❌ Erreur d'insertion au rang ${i}:`, error.message);
					return;
				}
				console.log(
					`🚀 Progression : ${Math.min(i + chunkSize, results.length)} / ${results.length}`,
				);
			}
			console.log("🎉 Données injectées avec succès dans Supabase !");
		});
}

run().catch(console.error);
