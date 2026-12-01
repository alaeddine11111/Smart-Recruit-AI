package tn.smartrecruit.ui.screens.recruiter

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import tn.smartrecruit.data.remote.dto.CandidateProfileDto
import tn.smartrecruit.di.appViewModelFactory
import tn.smartrecruit.ui.components.ErrorText
import tn.smartrecruit.ui.theme.TextMuted
import tn.smartrecruit.ui.theme.TextPrimary

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun RecruiterApplicationDetailScreen(
    applicationId: String,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    viewModel: RecruiterApplicationDetailViewModel = viewModel(factory = appViewModelFactory())
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val application = state.application
    val cv = state.cv
    var statusToConfirm by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(applicationId) { viewModel.load(applicationId) }

    Column(modifier.fillMaxSize()) {
        when {
            state.loading -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                CircularProgressIndicator()
            }

            state.error != null -> Column(
                Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(24.dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                TextButton(onClick = onBack) { Text("← Retour aux candidatures") }
                ErrorText(state.error)
            }

            application != null -> {
                Column(
                    Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    TextButton(onClick = onBack) { Text("← Retour aux candidatures") }
                    Text(application.offre.titre, style = MaterialTheme.typography.headlineMedium, color = TextPrimary)
                    Text(
                        "Postulée le ${formatApplicationDate(application.dateCandidature)}",
                        color = TextMuted
                    )
                    DetailSection("Candidat") {
                        DetailLine("Nom", state.candidate?.nom ?: "Nom indisponible")
                        DetailLine("E-mail", state.candidate?.email ?: application.candidateEmail)
                        DetailLine(
                            "Téléphone",
                            state.candidate?.telephone?.takeIf(String::isNotBlank)
                                ?: state.profile?.phone?.takeIf(String::isNotBlank)
                                ?: "Non renseigné"
                        )
                        DetailLine(
                            "Localisation",
                            state.candidate?.localisation?.takeIf(String::isNotBlank)
                                ?: state.profile?.location?.takeIf(String::isNotBlank)
                                ?: "Non renseignée"
                        )
                        state.candidateError?.let { ErrorText("Coordonnées indisponibles : $it") }
                    }
                    SkillsSection(state.profile, state.profileError)
                    EducationSection(state.profile, state.profileError)
                    ExperienceSection(state.profile, state.profileError)
                    DetailSection("Curriculum vitæ") {
                        when {
                            state.cvError != null -> ErrorText(state.cvError)
                            cv == null -> Text("Aucun CV n'est enregistré pour ce candidat.")
                            else -> {
                                DetailLine("Fichier", cv.fileName ?: "Nom indisponible")
                                DetailLine("Taille", "${(cv.size / 1024.0).toInt()} Ko")
                                DetailLine("Déposé le", formatApplicationDate(cv.uploadedAt))
                            }
                        }
                    }
                    DetailSection("Offre concernée") {
                        DetailLine("Titre", application.offre.titre)
                        DetailLine("Entreprise", application.offre.entrepriseNom ?: "Non renseignée")
                        DetailLine(
                            "Localisation",
                            "${application.offre.localisation} · ${application.offre.typeContrat}"
                        )
                    }
                    DetailLine("Statut", applicationStatusLabel(application.statut))
                    state.message?.let {
                        Text(
                            it,
                            color = if (state.actionError) MaterialTheme.colorScheme.error
                            else MaterialTheme.colorScheme.primary
                        )
                    }
                }
                StatusActions(
                    currentStatus = application.statut,
                    saving = state.saving,
                    onSelect = { statusToConfirm = it }
                )
            }
        }
    }

    statusToConfirm?.let { status ->
        val action = when (status) {
            "ACCEPTED" -> "accepter"
            "REJECTED" -> "refuser"
            else -> "mettre en attente"
        }
        AlertDialog(
            onDismissRequest = { statusToConfirm = null },
            title = { Text("Confirmer la décision") },
            text = { Text("Voulez-vous vraiment $action cette candidature ?") },
            confirmButton = {
                TextButton(onClick = {
                    statusToConfirm = null
                    viewModel.updateStatus(status)
                }) { Text("Confirmer") }
            },
            dismissButton = {
                TextButton(onClick = { statusToConfirm = null }) { Text("Annuler") }
            }
        )
    }
}

@Composable
private fun SkillsSection(profile: CandidateProfileDto?, error: String?) {
    DetailSection("Compétences validées") {
        when {
            error != null -> ErrorText(error)
            profile == null -> Text("Aucun profil enregistré pour ce candidat.")
            profile.validatedSkills.isNullOrEmpty() -> Text("Aucune compétence validée enregistrée.")
            else -> profile.validatedSkills.forEach { skill ->
                val label = listOfNotNull(
                    skill.name?.takeIf(String::isNotBlank),
                    skill.category?.takeIf(String::isNotBlank)
                ).joinToString(" · ")
                if (label.isNotBlank()) {
                    Surface(
                        modifier = Modifier.padding(vertical = 3.dp),
                        shape = RoundedCornerShape(50),
                        color = MaterialTheme.colorScheme.surfaceVariant
                    ) {
                        Text(
                            label,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun EducationSection(profile: CandidateProfileDto?, error: String?) {
    DetailSection("Formation et études") {
        when {
            error != null -> ErrorText(error)
            profile == null -> Text("Aucun profil enregistré pour ce candidat.")
            profile.education.isNullOrEmpty() -> Text("Aucune formation renseignée.")
            else -> profile.education.forEach { education ->
                val degree = education.degree?.takeIf(String::isNotBlank) ?: "Diplôme non précisé"
                val school = education.school?.takeIf(String::isNotBlank) ?: "Établissement non précisé"
                val dates = listOfNotNull(
                    education.startDate?.takeIf(String::isNotBlank),
                    education.endDate?.takeIf(String::isNotBlank)
                ).joinToString(" – ")
                DetailRecord(degree, listOf(school, dates).filter(String::isNotBlank).joinToString(" · "))
            }
        }
    }
}

@Composable
private fun ExperienceSection(profile: CandidateProfileDto?, error: String?) {
    DetailSection("Expérience professionnelle") {
        when {
            error != null -> ErrorText(error)
            profile == null -> Text("Aucun profil enregistré pour ce candidat.")
            profile.experiences.isNullOrEmpty() -> Text("Aucune expérience professionnelle renseignée.")
            else -> profile.experiences.forEach { experience ->
                val position = experience.position?.takeIf(String::isNotBlank) ?: "Poste non précisé"
                val company = experience.company?.takeIf(String::isNotBlank) ?: "Entreprise non précisée"
                val dates = listOfNotNull(
                    experience.startDate?.takeIf(String::isNotBlank),
                    experience.endDate?.takeIf(String::isNotBlank)
                ).joinToString(" – ")
                DetailRecord(position, listOf(company, dates).filter(String::isNotBlank).joinToString(" · "))
                experience.description?.takeIf(String::isNotBlank)?.let { Text(it) }
            }
        }
    }
}

@Composable
private fun DetailSection(title: String, content: @Composable () -> Unit) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
    ) {
        Column(
            Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Text(title, style = MaterialTheme.typography.titleLarge)
            content()
        }
    }
}

@Composable
private fun DetailLine(label: String, value: String) {
    Column {
        Text(label, style = MaterialTheme.typography.labelMedium, color = TextMuted)
        Text(value, style = MaterialTheme.typography.bodyLarge, color = TextPrimary)
    }
}

@Composable
private fun DetailRecord(title: String, subtitle: String) {
    Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
        Text(title, style = MaterialTheme.typography.titleSmall)
        if (subtitle.isNotBlank()) Text(subtitle, color = TextMuted)
    }
}

@Composable
private fun StatusActions(currentStatus: String, saving: Boolean, onSelect: (String) -> Unit) {
    Column(
        Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        OutlinedButton(
            onClick = { onSelect("PENDING") },
            enabled = !saving && currentStatus != "PENDING",
            modifier = Modifier.fillMaxWidth()
        ) {
            if (saving) CircularProgressIndicator(Modifier.height(18.dp), strokeWidth = 2.dp)
            else Text("Mettre en attente")
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(
                onClick = { onSelect("ACCEPTED") },
                enabled = !saving && currentStatus != "ACCEPTED",
                modifier = Modifier.weight(1f)
            ) { Text("Accepter") }
            Button(
                onClick = { onSelect("REJECTED") },
                enabled = !saving && currentStatus != "REJECTED",
                colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error),
                modifier = Modifier.weight(1f)
            ) { Text("Refuser") }
        }
    }
}
