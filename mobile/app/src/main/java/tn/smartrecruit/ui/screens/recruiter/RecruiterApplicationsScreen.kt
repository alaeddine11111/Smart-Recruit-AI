package tn.smartrecruit.ui.screens.recruiter

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ArrowDropDown
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import tn.smartrecruit.data.repository.RecruiterCandidatureItem
import tn.smartrecruit.di.appViewModelFactory
import tn.smartrecruit.ui.components.ErrorText
import tn.smartrecruit.ui.theme.TextMuted
import tn.smartrecruit.ui.theme.TextPrimary
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter

private data class ApplicationFilterOption(val value: String?, val label: String)

private val APPLICATION_STATUSES = listOf(
    ApplicationFilterOption(null, "Tous les statuts"),
    ApplicationFilterOption("PENDING", "En attente"),
    ApplicationFilterOption("ACCEPTED", "Acceptée"),
    ApplicationFilterOption("REJECTED", "Refusée")
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun RecruiterApplicationsScreen(
    onDetails: (String) -> Unit,
    isActive: Boolean,
    modifier: Modifier = Modifier,
    viewModel: RecruiterApplicationsViewModel = viewModel(factory = appViewModelFactory())
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val offerOptions = buildList {
        add(ApplicationFilterOption(null, "Toutes mes offres"))
        state.offers.forEach { add(ApplicationFilterOption(it.offreId, it.titre)) }
    }
    val visibleApplications = remember(state.applications, state.candidateQuery) {
        val query = state.candidateQuery.trim().lowercase()
        if (query.isBlank()) state.applications
        else state.applications.filter { item ->
            item.candidateName.lowercase().contains(query) ||
                    item.candidateEmail.lowercase().contains(query)
        }
    }

    LaunchedEffect(isActive) {
        if (isActive) viewModel.reload()
    }

    Column(modifier.fillMaxSize().padding(horizontal = 16.dp)) {
        Text(
            "Candidatures reçues",
            style = MaterialTheme.typography.headlineMedium,
            color = TextPrimary,
            modifier = Modifier.padding(top = 16.dp, bottom = 12.dp)
        )
        FilterSelector(
            label = "Offre d'emploi",
            selected = offerOptions.firstOrNull { it.value == state.offerFilter }?.label ?: "Toutes mes offres",
            options = offerOptions,
            onSelected = viewModel::setOfferFilter
        )
        Spacer(Modifier.height(8.dp))
        FilterSelector(
            label = "Statut",
            selected = APPLICATION_STATUSES.firstOrNull { it.value == state.statusFilter }?.label
                ?: "Tous les statuts",
            options = APPLICATION_STATUSES,
            onSelected = viewModel::setStatusFilter
        )
        Spacer(Modifier.height(8.dp))
        OutlinedTextField(
            value = state.candidateQuery,
            onValueChange = viewModel::setCandidateQuery,
            modifier = Modifier.fillMaxWidth(),
            label = { Text("Nom ou e-mail du candidat") },
            placeholder = { Text("Rechercher un candidat") },
            singleLine = true
        )
        state.filtersError?.let {
            ErrorText("Impossible de charger la liste des offres : $it")
        }
        Spacer(Modifier.height(8.dp))

        PullToRefreshBox(
            isRefreshing = state.refreshing,
            onRefresh = { viewModel.reload(pull = true) },
            modifier = Modifier.weight(1f)
        ) {
            when {
                state.loading -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator()
                }

                state.error != null -> Column(
                    Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(24.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    ErrorText(state.error)
                    TextButton(onClick = { viewModel.reload() }) { Text("Réessayer") }
                }

                visibleApplications.isEmpty() -> Box(
                    Modifier.fillMaxSize().padding(24.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        if (state.applications.isEmpty()) {
                            "Vous n'avez pas encore reçu de candidature."
                        } else {
                            "Aucune candidature ne correspond à cette recherche."
                        },
                        color = TextMuted
                    )
                }

                else -> LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    contentPadding = PaddingValues(bottom = 20.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    items(visibleApplications, key = { it.application.id }) { item ->
                        ApplicationCard(item, onDetails = { onDetails(item.application.id) })
                    }
                }
            }
        }
    }
}

@Composable
private fun FilterSelector(
    label: String,
    selected: String,
    options: List<ApplicationFilterOption>,
    onSelected: (String?) -> Unit
) {
    var expanded by remember { mutableStateOf(false) }
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(label, style = MaterialTheme.typography.labelLarge)
        Box {
            OutlinedButton(onClick = { expanded = true }, modifier = Modifier.fillMaxWidth()) {
                Text(
                    selected,
                    modifier = Modifier.weight(1f),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Icon(Icons.Outlined.ArrowDropDown, contentDescription = "Afficher les options")
            }
            DropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
                options.forEach { option ->
                    DropdownMenuItem(
                        text = { Text(option.label, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                        onClick = {
                            expanded = false
                            onSelected(option.value)
                        }
                    )
                }
            }
        }
    }
}

@Composable
private fun ApplicationCard(item: RecruiterCandidatureItem, onDetails: () -> Unit) {
    val application = item.application
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
    ) {
        Column(
            Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    item.candidateName,
                    style = MaterialTheme.typography.titleMedium,
                    modifier = Modifier.weight(1f)
                )
                StatusBadge(application.statut)
            }
            Text(item.candidateEmail, color = TextMuted, style = MaterialTheme.typography.bodyMedium)
            Text(application.offre.titre, style = MaterialTheme.typography.bodyLarge)
            Text(
                "Date : ${formatApplicationDate(application.dateCandidature)}",
                color = TextMuted,
                style = MaterialTheme.typography.bodySmall
            )
            if (item.candidateError != null) {
                Text("Les coordonnées du candidat n'ont pas pu être chargées.", color = MaterialTheme.colorScheme.error)
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                TextButton(onClick = onDetails) { Text("Consulter") }
            }
        }
    }
}

@Composable
private fun StatusBadge(status: String) {
    val (background, foreground, label) = when (status) {
        "PENDING" -> Triple(
            MaterialTheme.colorScheme.secondaryContainer,
            MaterialTheme.colorScheme.onSecondaryContainer,
            "En attente"
        )
        "ACCEPTED" -> Triple(
            MaterialTheme.colorScheme.primaryContainer,
            MaterialTheme.colorScheme.onPrimaryContainer,
            "Acceptée"
        )
        "REJECTED" -> Triple(
            MaterialTheme.colorScheme.errorContainer,
            MaterialTheme.colorScheme.onErrorContainer,
            "Refusée"
        )
        else -> Triple(MaterialTheme.colorScheme.surfaceVariant, MaterialTheme.colorScheme.onSurfaceVariant, status)
    }
    Surface(shape = RoundedCornerShape(50), color = background) {
        Text(
            label,
            color = foreground,
            style = MaterialTheme.typography.labelMedium,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
        )
    }
}

internal fun applicationStatusLabel(status: String): String = when (status) {
    "PENDING" -> "En attente"
    "ACCEPTED" -> "Acceptée"
    "REJECTED" -> "Refusée"
    else -> status
}

internal fun formatApplicationDate(value: String?): String {
    if (value.isNullOrBlank()) return "Date indisponible"
    return try {
        DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")
            .withZone(ZoneId.systemDefault())
            .format(Instant.parse(value))
    } catch (_: java.time.format.DateTimeParseException) {
        value
    }
}
