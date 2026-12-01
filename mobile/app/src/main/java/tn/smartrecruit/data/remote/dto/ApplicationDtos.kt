package tn.smartrecruit.data.remote.dto

import com.google.gson.annotations.SerializedName

/** A candidate's application to an internal offer (offer-service /api/candidatures). */
data class CandidatureDto(
    @SerializedName("id") val id: String,
    @SerializedName("offreId") val offreId: String,
    @SerializedName("dateCandidature") val dateCandidature: String? = null,
    @SerializedName("statut") val statut: String? = null,
    @SerializedName("offre") val offre: OffreDto? = null
)

/** History of external offer links opened by the candidate. */
data class CandidatureExterneDto(
    @SerializedName("id") val id: String,
    @SerializedName("offreId") val offreId: String,
    @SerializedName("titre") val titre: String,
    @SerializedName("entreprise") val entreprise: String? = null,
    @SerializedName("urlExterne") val urlExterne: String,
    @SerializedName("source") val source: String? = null,
    @SerializedName("dateClic") val dateClic: String? = null,
    @SerializedName("statut") val statut: String? = null
)

/** Body of POST /api/candidatures/externes. */
data class TrackExternalApplicationRequestDto(
    @SerializedName("offreId") val offreId: String,
    @SerializedName("titre") val titre: String,
    @SerializedName("entreprise") val entreprise: String? = null,
    @SerializedName("urlExterne") val urlExterne: String,
    @SerializedName("source") val source: String
)

/** An application received by a recruiter (offer-service /api/recruteur/candidatures). */
data class RecruiterCandidatureDto(
    @SerializedName("id") val id: String,
    @SerializedName("candidateEmail") val candidateEmail: String,
    @SerializedName("offreId") val offreId: String,
    @SerializedName("dateCandidature") val dateCandidature: String,
    @SerializedName("statut") val statut: String,
    @SerializedName("offre") val offre: OffreDto
)

data class RecruiterApplicationStatsDto(
    @SerializedName("total") val total: Long,
    @SerializedName("pending") val pending: Long,
    @SerializedName("accepted") val accepted: Long,
    @SerializedName("rejected") val rejected: Long,
    @SerializedName("offers") val offers: List<OfferApplicationStatsDto> = emptyList()
)

data class OfferApplicationStatsDto(
    @SerializedName("offreId") val offreId: String,
    @SerializedName("titre") val titre: String,
    @SerializedName("total") val total: Long,
    @SerializedName("pending") val pending: Long,
    @SerializedName("accepted") val accepted: Long,
    @SerializedName("rejected") val rejected: Long
)

/** Candidate contact details returned by auth-service after offer ownership is verified. */
data class RecruiterCandidateDto(
    @SerializedName("nom") val nom: String,
    @SerializedName("email") val email: String,
    @SerializedName("telephone") val telephone: String? = null,
    @SerializedName("localisation") val localisation: String? = null
)

data class ApplicationStatusUpdateRequestDto(
    @SerializedName("statut") val statut: String
)
