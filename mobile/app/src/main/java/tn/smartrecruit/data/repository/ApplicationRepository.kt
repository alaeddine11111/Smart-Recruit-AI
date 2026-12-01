package tn.smartrecruit.data.repository

import com.google.gson.JsonParser
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import retrofit2.HttpException
import tn.smartrecruit.data.remote.AuthApi
import tn.smartrecruit.data.remote.OfferApi
import tn.smartrecruit.data.remote.dto.CandidatureDto
import tn.smartrecruit.data.remote.dto.CandidatureExterneDto
import tn.smartrecruit.data.remote.dto.ApplicationStatusUpdateRequestDto
import tn.smartrecruit.data.remote.dto.OfferApplicationStatsDto
import tn.smartrecruit.data.remote.dto.RecruiterApplicationStatsDto
import tn.smartrecruit.data.remote.dto.RecruiterCandidateDto
import tn.smartrecruit.data.remote.dto.RecruiterCandidatureDto
import tn.smartrecruit.data.remote.dto.TrackExternalApplicationRequestDto
import tn.smartrecruit.data.remote.toUserMessage
import tn.smartrecruit.data.remote.toOfferError

/** Candidate applications (offer-service /api/candidatures). */
class ApplicationRepository(
    private val api: OfferApi,
    private val authApi: AuthApi
) {

    suspend fun myApplications(): Result<List<CandidatureDto>> = call { api.myApplications() }

    suspend fun myExternalApplications(): Result<List<CandidatureExterneDto>> = call { api.myExternalApplications() }

    suspend fun apply(offreId: String): Result<CandidatureDto> = call { api.apply(offreId) }

    suspend fun trackExternal(request: TrackExternalApplicationRequestDto): Result<CandidatureExterneDto> =
        call { api.trackExternalApplication(request) }

    suspend fun recruiterApplicationStats(): Result<RecruiterApplicationStatsDto> =
        call { api.getRecruiterApplicationStats() }

    suspend fun recruiterApplication(id: String): Result<RecruiterCandidatureDto> =
        call { api.getRecruiterApplication(id) }

    suspend fun updateRecruiterApplicationStatus(
        id: String,
        status: String
    ): Result<RecruiterCandidatureDto> =
        call { api.updateRecruiterApplicationStatus(id, ApplicationStatusUpdateRequestDto(status)) }

    suspend fun recruiterCandidate(id: String): Result<RecruiterCandidateDto> = try {
        Result.success(authApi.getRecruiterCandidate(id))
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        Result.failure(Exception(e.toUserMessage(), e))
    }

    suspend fun recruiterApplications(
        offreId: String?,
        statut: String?
    ): Result<List<RecruiterCandidatureItem>> = call {
        val applications = api.getRecruiterApplications(offreId, statut)
        coroutineScope {
            applications.map { application ->
                async {
                    try {
                        RecruiterCandidatureItem(
                            application = application,
                            candidate = authApi.getRecruiterCandidate(application.id)
                        )
                    } catch (e: CancellationException) {
                        throw e
                    } catch (e: Exception) {
                        RecruiterCandidatureItem(
                            application = application,
                            candidate = null,
                            candidateError = e.toUserMessage()
                        )
                    }
                }
            }.awaitAll()
        }
    }

    private suspend fun <T> call(block: suspend () -> T): Result<T> = try {
        Result.success(block())
    } catch (e: CancellationException) {
        throw e
    } catch (e: HttpException) {
        Result.failure(Exception(detailMessage(e) ?: e.toOfferError().message ?: "Erreur inattendue.", e))
    } catch (e: Exception) {
        Result.failure(e.toOfferError())
    }

    /** Spring ProblemDetail uses "detail"; keep it (especially the 409 "already applied" message). */
    private fun detailMessage(error: HttpException): String? = runCatching {
        JsonParser.parseString(error.response()?.errorBody()?.string()).asJsonObject
            .get("detail")?.asString
    }.getOrNull()
}

data class RecruiterCandidatureItem(
    val application: RecruiterCandidatureDto,
    val candidate: RecruiterCandidateDto?,
    val candidateError: String? = null
) {
    val candidateName: String
        get() = candidate?.nom?.takeIf(String::isNotBlank) ?: "Nom indisponible"

    val candidateEmail: String
        get() = candidate?.email?.takeIf(String::isNotBlank) ?: application.candidateEmail
}
