import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import type { Tables } from "@/lib/database.types";

interface ComprovanteInscricaoPDFProps {
    school: Tables<"schools">;
    enrollment: Tables<"enrollments">;
    selectedModalities: {
        category: string;
        modalityName: string;
        gender: string;
    }[];
}

const styles = StyleSheet.create({
    page: {
        padding: 40,
        fontFamily: "Helvetica",
    },
    header: {
        marginBottom: 20,
        borderBottomWidth: 2,
        borderBottomColor: "#065f46",
        paddingBottom: 10,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-end",
    },
    titleContainer: {
        flex: 1,
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#065f46",
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 10,
        color: "#64748b",
    },
    receiptCode: {
        fontSize: 10,
        color: "#0f172a",
        textAlign: "right",
    },
    section: {
        marginBottom: 20,
        backgroundColor: "#f8fafc",
        padding: 15,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#e2e8f0",
    },
    flexRow: {
        flexDirection: "row",
        marginBottom: 10,
    },
    colHalf: {
        width: "50%",
    },
    label: {
        fontSize: 9,
        color: "#64748b",
        textTransform: "uppercase",
        marginBottom: 2,
    },
    value: {
        fontSize: 12,
        color: "#0f172a",
        fontWeight: "bold",
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#065f46",
        marginTop: 15,
        marginBottom: 10,
        paddingBottom: 5,
        borderBottomWidth: 1,
        borderBottomColor: "#e2e8f0",
    },
    table: {
        width: "auto",
        marginTop: 10,
    },
    tableRowHeader: {
        flexDirection: "row",
        borderBottomWidth: 1,
        borderBottomColor: "#cbd5e1",
        paddingBottom: 5,
        marginBottom: 5,
    },
    tableRow: {
        flexDirection: "row",
        paddingVertical: 4,
        borderBottomWidth: 1,
        borderBottomColor: "#f1f5f9",
    },
    colCategory: {
        width: "40%",
    },
    colModality: {
        width: "35%",
    },
    colGender: {
        width: "25%",
    },
    tableHeaderCell: {
        fontSize: 9,
        fontWeight: "bold",
        color: "#64748b",
        textTransform: "uppercase",
    },
    tableCell: {
        fontSize: 10,
        color: "#334155",
    },
    footer: {
        position: "absolute",
        bottom: 30,
        left: 40,
        right: 40,
        textAlign: "center",
        color: "#94a3b8",
        fontSize: 9,
        borderTopWidth: 1,
        borderTopColor: "#e2e8f0",
        paddingTop: 10,
    },
});

const categoryMap: Record<string, string> = {
    fundamental_i: "Ensino Fundamental I",
    pre_mirim: "Pré-Mirim (Nascidos 2013-2015)",
    mirim: "Mirim (Nascidos 2011-2012)",
};

const genderMap: Record<string, string> = {
    male: "Masculino",
    female: "Feminino",
    pcd: "PCD",
};

export const ComprovanteInscricaoPDF = ({
    school,
    enrollment,
    selectedModalities,
}: ComprovanteInscricaoPDFProps) => {
    // Sort modalities by category then name
    const sortedModalities = [...selectedModalities].sort((a, b) => {
        if (a.category !== b.category) {
            return a.category.localeCompare(b.category);
        }
        return a.modalityName.localeCompare(b.modalityName);
    });

    const formattedDate = enrollment.submitted_at
        ? new Date(enrollment.submitted_at).toLocaleString("pt-BR")
        : "Data não registrada";

    return (
        <Document>
            <Page size="A4" style={styles.page}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.titleContainer}>
                        <Text style={styles.title}>JEM 2026</Text>
                        <Text style={styles.subtitle}>Jogos Escolares Municipais de Caraguatatuba</Text>
                        <Text style={styles.subtitle}>Comprovante Oficial de Inscrição</Text>
                    </View>
                    <View>
                        <Text style={styles.receiptCode}>CÓDIGO DE INSCRIÇÃO</Text>
                        <Text style={[styles.receiptCode, { fontWeight: "bold", fontSize: 12 }]}>
                            {enrollment.id.split("-")[0].toUpperCase()}
                        </Text>
                    </View>
                </View>

                {/* Informações da Escola */}
                <View style={styles.section}>
                    <View style={styles.flexRow}>
                        <View style={styles.colHalf}>
                            <Text style={styles.label}>Unidade Escolar</Text>
                            <Text style={styles.value}>{school.name}</Text>
                        </View>
                        <View style={styles.colHalf}>
                            <Text style={styles.label}>Código INEP</Text>
                            <Text style={styles.value}>{school.inep_code}</Text>
                        </View>
                    </View>
                    <View style={styles.flexRow}>
                        <View style={styles.colHalf}>
                            <Text style={styles.label}>Data da Confirmação</Text>
                            <Text style={styles.value}>{formattedDate}</Text>
                        </View>
                        <View style={styles.colHalf}>
                            <Text style={styles.label}>E-mail Institucional</Text>
                            <Text style={styles.value}>{school.email}</Text>
                        </View>
                    </View>
                </View>

                {/* Modalidades Inscritas */}
                <Text style={styles.sectionTitle}>Equipes Inscritas ({sortedModalities.length})</Text>

                <View style={styles.table}>
                    <View style={styles.tableRowHeader}>
                        <View style={styles.colCategory}>
                            <Text style={styles.tableHeaderCell}>Categoria</Text>
                        </View>
                        <View style={styles.colModality}>
                            <Text style={styles.tableHeaderCell}>Modalidade</Text>
                        </View>
                        <View style={styles.colGender}>
                            <Text style={styles.tableHeaderCell}>Naipe / Gênero</Text>
                        </View>
                    </View>

                    {sortedModalities.map((mod, index) => (
                        <View style={styles.tableRow} key={index}>
                            <View style={styles.colCategory}>
                                <Text style={styles.tableCell}>{categoryMap[mod.category] || mod.category}</Text>
                            </View>
                            <View style={styles.colModality}>
                                <Text style={styles.tableCell}>{mod.modalityName}</Text>
                            </View>
                            <View style={styles.colGender}>
                                <Text style={styles.tableCell}>{genderMap[mod.gender] || mod.gender}</Text>
                            </View>
                        </View>
                    ))}
                </View>

                {/* Footer */}
                <Text style={styles.footer} fixed>
                    Este é um documento oficial gerado pelo Sistema JEM 2026. A participação das equipes listadas
                    acima está sujeita à validação das documentações e cumprimento do regulamento oficial.
                    Qualquer alteração após esta data requer autorização expressa da comissão organizadora.
                </Text>
            </Page>
        </Document>
    );
};
