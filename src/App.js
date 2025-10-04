import React, { useState } from 'react';
import {
    createTheme,
    ThemeProvider,
    CssBaseline,
    Container,
    AppBar,
    Toolbar,
    Typography,
    Box,
    Tabs,
    Tab,
    TextField,
    Button,
    CircularProgress,
    Alert,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Link
} from '@mui/material';
import ScienceIcon from '@mui/icons-material/Science';

// --- Configuration ---
const API_BASE_URL = 'https://health-ai-2-sajj.onrender.com';

// --- Material-UI Theme ---
const theme = createTheme({
    palette: {
        primary: {
            main: '#00897B', // A professional teal
        },
        secondary: {
            main: '#FFC107',
        },
        background: {
            default: '#f4f6f8',
            paper: '#ffffff',
        },
    },
    typography: {
        fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
        h4: {
            fontWeight: 700,
        },
        h5: {
            fontWeight: 600,
        },
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    textTransform: 'none',
                    borderRadius: 8,
                    padding: '10px 20px',
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                },
            },
        },
        MuiTextField: {
             styleOverrides: {
                root: {
                    borderRadius: 8,
                },
            },
        }
    },
});


// --- Helper Components ---
const JsonViewer = ({ data }) => (
    <Paper variant="outlined" sx={{ bgcolor: 'background.default', p: 2, mt: 2 }}>
        <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-all', fontSize: '0.875rem' }}>
            {JSON.stringify(data, null, 2)}
        </pre>
    </Paper>
);

// --- Page Components ---

const ProcessReportPage = () => {
    const [reportText, setReportText] = useState('CBC: Hemglobin 10.2 g/dL (Low)\nWBC 11200 /uL (Hgh)\nPlatelets 140 x10^3/uL (Low)');
    const [result, setResult] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async () => {
        setIsLoading(true);
        setError('');
        setResult(null);
        try {
            const response = await fetch(`${API_BASE_URL}/api/process-report`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: reportText }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.reason || 'Processing failed. Please check the report format.');
            setResult(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };
    
    const renderTestRow = (test) => {
        let statusSx = {};
        if (test.status === 'low') statusSx = { color: 'primary.dark', bgcolor: 'info.lighter' };
        if (test.status === 'high') statusSx = { color: 'error.dark', bgcolor: 'error.lighter' };

        return (
            <TableRow key={test.name} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                <TableCell component="th" scope="row" sx={{ fontWeight: 'medium' }}>{test.name}</TableCell>
                <TableCell align="center">{test.value.toLocaleString()} {test.unit}</TableCell>
                <TableCell align="center">
                     <Box component="span" sx={{ px: 2, py: 0.5, borderRadius: '12px', textTransform: 'capitalize', fontSize: '0.75rem', fontWeight: 'bold', ...statusSx }}>
                        {test.status}
                    </Box>
                </TableCell>
                <TableCell align="center" sx={{ display: { xs: 'none', sm: 'table-cell' } }}>{test.ref_range.low.toLocaleString()} - {test.ref_range.high.toLocaleString()}</TableCell>
            </TableRow>
        );
    };

    return (
        <Box>
            <Typography variant="h5" gutterBottom>Full Report Processing</Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Enter a medical report below to receive a simplified summary and breakdown of the results.
            </Typography>
            <TextField
                fullWidth
                multiline
                rows={6}
                label="Medical Report Text"
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                placeholder="e.g., CBC: Hemoglobin 10.2 g/dL (Low)..."
            />
            <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={handleSubmit}
                disabled={isLoading}
                sx={{ mt: 2, py: 1.5 }}
            >
                {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Analyze Full Report'}
            </Button>
            {error && <Alert severity="error" sx={{ mt: 3 }}>{error}</Alert>}
            {result && result.status === 'ok' && (
                <Box sx={{ mt: 4 }}>
                    <Paper sx={{ p: 2, mb: 3, bgcolor: 'primary.lighter', border: '1px solid', borderColor: 'primary.light' }}>
                        <Typography variant="h6" sx={{ color: 'primary.dark', mb: 1 }}>Simplified Summary</Typography>
                        <Typography variant="body1" sx={{ color: 'primary.dark' }}>{result.summary}</Typography>
                    </Paper>
                    <Typography variant="h6" sx={{ mb: 2 }}>Detailed Results</Typography>
                    <TableContainer component={Paper} variant="outlined">
                        <Table>
                            <TableHead sx={{ bgcolor: 'background.default' }}>
                                <TableRow>
                                    <TableCell>Test Name</TableCell>
                                    <TableCell align="center">Value</TableCell>
                                    <TableCell align="center">Status</TableCell>
                                    <TableCell align="center" sx={{ display: { xs: 'none', sm: 'table-cell' } }}>Reference Range</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {result.tests.map(renderTestRow)}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
            )}
        </Box>
    );
};

const SingleStepPage = ({ title, description, endpoint, initialInput, inputLabel, isJson = false }) => {
    const [inputValue, setInputValue] = useState(isJson ? JSON.stringify(initialInput, null, 2) : initialInput);
    const [result, setResult] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async () => {
        setIsLoading(true);
        setError('');
        setResult(null);
        try {
            const body = isJson ? JSON.parse(inputValue) : { text: inputValue };
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.reason || 'Request failed.');
            setResult(data);
        } catch (err) {
            setError(isJson ? `Invalid JSON input or API Error: ${err.message}` : err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Box>
            <Typography variant="h5" gutterBottom>{title}</Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>{description}</Typography>
            <TextField
                fullWidth
                multiline
                rows={isJson ? 10 : 5}
                label={inputLabel}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                inputProps={{ style: isJson ? { fontFamily: 'monospace', fontSize: '0.875rem' } : {} }}
            />
            <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={handleSubmit}
                disabled={isLoading}
                sx={{ mt: 2, py: 1.5 }}
            >
                {isLoading ? <CircularProgress size={24} color="inherit" /> : `Run ${title.split(':')[1]}`}
            </Button>
            {error && <Alert severity="error" sx={{ mt: 3 }}>{error}</Alert>}
            {result && (
                <Box sx={{ mt: 4 }}>
                    <Typography variant="h6">Result:</Typography>
                    <JsonViewer data={result} />
                </Box>
            )}
        </Box>
    );
};


// --- Main App Component ---
function App() {
    const [page, setPage] = useState(0);

    const handleTabChange = (event, newValue) => {
        setPage(newValue);
    };

    const renderPage = () => {
        switch (page) {
            case 0: return <ProcessReportPage />;
            case 1: return <SingleStepPage title="Step 1: Extract" description="Enter raw text to extract test names and values. This simulates the OCR step." endpoint="/api/extract" initialInput={'CBC: Hemglobin 10.2 g/dL (Low)'} inputLabel="Raw Report Text"/>;
            case 2: return <SingleStepPage title="Step 2: Normalize" description="Provide the JSON output from the extraction step to get standardized test data." endpoint="/api/normalize" initialInput={{ "tests_raw": ["Hemoglobin 10.2 g/dL (Low)", "WBC 11200 /uL (High)"] }} inputLabel="JSON from Extraction" isJson={true}/>;
            case 3: return <SingleStepPage title="Step 3: Summarize" description="Provide the normalized JSON to generate a patient-friendly explanation." endpoint="/api/summarize" initialInput={{ "tests": [{"name":"Hemoglobin","value":10.2,"unit":"g/dL","status":"low","ref_range":{"low":12,"high":15}},{"name":"WBC","value":11200,"unit":"/uL","status":"high","ref_range":{"low":4000,"high":11000}}]}} inputLabel="JSON from Normalization" isJson={true}/>;
            default: return <ProcessReportPage />;
        }
    };
    
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
             <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
                body { font-family: 'Inter', sans-serif; }
            `}</style>
            <AppBar position="static" color="default" elevation={1} sx={{ bgcolor: 'background.paper' }}>
                <Container maxWidth="lg">
                    <Toolbar disableGutters>
                        <ScienceIcon color="primary" sx={{ mr: 1.5, fontSize: '2rem' }} />
                        <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
                            Health AI Report Analyzer
                        </Typography>
                    </Toolbar>
                </Container>
            </AppBar>
            <Container maxWidth="md" sx={{ py: 4 }}>
                <Paper elevation={0} sx={{ border: '1px solid #e0e0e0' }}>
                     <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                        <Tabs value={page} onChange={handleTabChange} aria-label="navigation tabs" variant="scrollable" scrollButtons="auto">
                            <Tab label="Full Process" />
                            <Tab label="Step 1: Extract" />
                            <Tab label="Step 2: Normalize" />
                            <Tab label="Step 3: Summarize" />
                        </Tabs>
                    </Box>
                    <Box sx={{ p: {xs: 2, sm: 3, md: 4} }}>
                        {renderPage()}
                    </Box>
                </Paper>
            </Container>
            <Box component="footer" sx={{ py: 4, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                    &copy; {new Date().getFullYear()} Health AI. All rights reserved. | Generated on {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} in Lucknow, India.
                </Typography>
            </Box>
        </ThemeProvider>
    );
}

export default App;

