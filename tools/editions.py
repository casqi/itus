"""Generate 2015–2025 practice editions. Dates are labels, not paper provenance."""
from pathlib import Path
from fractions import Fraction as F
from math import comb
from random import Random
import json

rng = Random(4040)
root = Path(__file__).resolve().parents[1]
seen = set()
bank = []


def fmt(x):
    return f"{x:.6g}" if isinstance(x, float) else str(x)


def ask(prompt, answer, why, *wrong):
    options = [fmt(answer)]
    for value in wrong:
        if fmt(value) not in options:
            options.append(fmt(value))
        if len(options) == 3:
            break
    if len(options) != 3 or prompt in seen:
        raise ValueError((prompt, options))
    seen.add(prompt)
    rng.shuffle(options)
    items.append([subject, prompt, options, options.index(fmt(answer)), why])


def num(prompt, value, method, unit='', step=1):
    def label(n):
        return (fmt(n) + ' ' + unit).strip()
    others = [value + k * step for k in (-2, -1, 1, 2, 3)
              if value < 0 or value + k * step >= 0]
    rng.shuffle(others)
    ask(prompt, label(value), method + ' Result: ' + label(value) + '.',
        *map(label, others))


def probability(prompt, a, b, why):
    result = F(a, b)
    wrong = [F(b-a, b), F(a, b+1), F(a+1, b), F(a-1, b)]
    rng.shuffle(wrong)
    ask(prompt, result, why + f' The fraction is {a}/{b} = {result}.', *wrong)


def pairs(data, left, right, count=1):
    """Use independent forward and reverse items, separated by five editions."""
    rows = [line.split('|') for line in data.strip().splitlines()]
    assert len(rows) == 11 * count and all(len(row) == 2 for row in rows)
    paired.add((subject, len(items)))
    for j in range(count):
        for side, question in enumerate((left, right)):
            index = ((y + 5*side) % 11) * count + j
            given, answer = rows[index][::1 if side == 0 else -1]
            distractors = [r[1-side] for k,r in enumerate(rows) if k != index]
            rng.shuffle(distractors)
            ask(question.format(given), answer,
                f'{rows[index][0]} — {rows[index][1]}.', *distractors)


def maths():
    a,b,c = [(3,4,5),(5,12,13),(8,15,17),(7,24,25),(20,21,29),(12,35,37),
             (9,40,41),(28,45,53),(11,60,61),(16,63,65),(33,56,65)][y]
    ask(f'For acute θ, sin θ = {a}/{c}. Find cos θ.', F(b,c),
        f'Use cos² θ = 1 − sin² θ and take the positive root {b}/{c}.', F(a,b), F(c,b))
    ask(f'If tan x = {a}/{b}, find sin 2x.', F(2*a*b,c*c),
        'Use 2 tan x divided by 1 + tan² x.', F(a,c), F(b,c))
    ask(f'If cos t = {b}/{c}, what is cos 2t?', F(b*b-a*a,c*c),
        'Double the square of the given cosine, then subtract one.', F(a*a-b*b,c*c), F(b*b,c*c))
    num(f'How many roots does sin({n}x) = 0 have for 0° ≤ x < 360°?',2*n,
        f'Each of the {n} cycles has two zeros when the right endpoint is excluded.')
    num(f'What is the smallest positive period of tan({n}x), with x in degrees?',F(180,n),
        'Divide 180 degrees by the coefficient of x.')
    num(f'Find the modulus of {a} − {b}i.',c,'Take the square root of the sum of the squares.')
    num(f'Find the real part of ({n} + 2i)(3 − 4i).',3*n+8,'Multiply the real parts and subtract the product of the imaginary coefficients.')
    num(f'Find the imaginary coefficient of ({n} − i)².',-2*n,'The cross term is twice the product of the real and imaginary parts.')
    num(f'If z = {n} + 3i, calculate z times its conjugate.',n*n+9,'The product equals the squared modulus.',step=3)
    ask(f'Solve (1 + i)z = {2*n}.',f'{n} − {n}i','Multiply by the conjugate of 1 + i and divide by 2.',f'{n} + {n}i',f'{2*n} − {n}i')
    probability(f'A box has {n} green beads and 5 red beads. Two are drawn without replacement. Find the chance of two green beads.',n*(n-1),(n+5)*(n+4),'Multiply the first green fraction by the remaining green fraction.')
    probability(f'A fair coin is tossed {n} times. What is the chance of exactly one tail?',n,2**n,'There is one possible position per toss for the tail among all equally likely sequences.')
    num(f'How many committees of 3 can be chosen from {n+4} students?',comb(n+4,3),'Multiply three consecutive decreasing counts and divide by 3! since order is irrelevant.')
    num(f'How many ways can a captain and a deputy be selected from {n+3} players?',(n+3)*(n+2),'Each captain has one fewer choice for deputy.')
    probability(f'Among {n+7} runners, {n} train before school. If a runner is chosen at random, what is the chance they train later, assuming the rest all train later?',7,n+7,'Subtract early runners from the total before dividing.')
    probability(f'A fair spinner numbered 1 to {2*n+1} is spun once. Find the probability of an even result.',n,2*n+1,'Count the even integers and divide by the number of sectors of equal size.')
    num(f'Find the mean of {n}, {n+2}, {n+3} and {n+7}.',n+3,'Sum all four values and divide by four.')
    num(f'Find the median of {n+11}, {n-1}, {n+7}, {n}, {n+4}.',n+4,'Sort the data and select the third value.')
    num(f'The population variance is {n*n}. If every value is tripled, what is the new standard deviation?',3*n,'Take the square root of variance and multiply by three.')
    num(f'A class of 20 averages {n+40} marks and another 10 average {n+55}. Find the combined mean.',n+45,'Weight the group means in the ratio 2 to 1 and divide the total by three.')
    num(f'What is the range of {n}, {3*n+1}, {2*n}, {n+1} and {4*n}?',3*n,'Subtract the smallest observation from the largest.')
    num(f'As x tends to {n}, find the limit of (x² − {n*n})/(x − {n}).',2*n,'Factor the difference of squares, cancel the common factor and evaluate.')
    num(f'What is the limit of ({2*n}x² + 3)/(2x² + 7) as x tends to infinity?',n,'Divide both parts by x² and take the ratio of leading coefficients.')
    num(f'For x ≠ 2, f(x) = {n}x + 7. What value of f(2) makes f continuous?',2*n+7,'The missing value must equal the limit from both sides.')
    num(f'Find the limit of (x³ − {n**3})/(x − {n}) as x approaches {n}.',3*n*n,'Cancel the linear factor of the difference of cubes. At the limit the three remaining terms each equal the square of the given number.')
    num(f'If f(x) = x² + {n}x, evaluate the limit of [f(1+h) − f(1)]/h as h approaches zero.',n+2,'The difference quotient gives the derivative 2x plus the linear coefficient, evaluated at 1.')
    num(f'Find the gradient of y = {n}x² − 5x at x = 3.',6*n-5,'Double the quadratic coefficient, multiply by 3 and subtract 5.')
    num(f'At what x does x² − {2*n}x + 8 have its minimum?',n,'Set the derivative equal to zero. The second derivative is positive.')
    num(f'Find the derivative of (x + {n})³ at x = 0.',3*n*n,'Apply the chain rule to get three times the square of the inner expression.')
    num(f'An object moves with displacement s = t³ + {n}t² metres. What is its acceleration at t = 2 seconds?',12+2*n,'Differentiate twice to obtain 6t plus twice the quadratic coefficient.','m/s²')
    num(f'If y = (x + 1)(x + {n}), find the slope at x = 2.',n+5,'Expand and differentiate the quadratic, then substitute 2.')
    ask(f'Find the slope of the normal to y = {n}x + 1.',F(-1,n),'Perpendicular slopes have product −1.',F(1,n),-n)
    num(f'Find the rate of increase of the area of a square with respect to side length at side {n} cm.',2*n,'The derivative of the square of the side length is twice the side length.','cm')
    num(f'Find the integral of 2x from 0 to {n}.',n*n,'Evaluate x² at the bounds and subtract.')
    num(f'Integrate {n}x + 3 from x = 0 to x = 2.',2*n+6,'Use the linear coefficient times x²/2 plus 3x at the two bounds.')
    num(f'If f′(x) = 3x² and f(0) = {n}, what is f(2)?',8+n,'The antiderivative is x³ plus the initial value.')
    num(f'Find the area under y = {n} − x between x = 0 and x = {n}.',F(n*n,2),'The area is a triangle with equal base and height.',step=F(1,2))
    num(f'Find the integral of x² from −{n} to {n}.',F(2*n**3,3),'Double the integral from zero to the positive bound because x² is even.')
    num(f'A cyclist has speed v(t) = 2t + {n} m/s. How far does the cyclist travel during the first 3 seconds?',9+3*n,'Integrate speed from zero to three using t² plus the constant speed term times t.','m')
    num(f'Which coefficient of x⁴ in an antiderivative of {4*n}x³ gives the stated derivative?',n,'Raise the power by one and divide the original coefficient by the new power.')

def physics():
    pairs("""Resonance|An oscillator responds strongly when driven near its natural frequency
Damping|Energy losses progressively reduce oscillation amplitude
Simple harmonic motion|Acceleration is proportional to displacement and directed towards equilibrium
Period|Time taken for a complete oscillation
Frequency|Number of complete cycles per second
Amplitude|Maximum displacement from equilibrium
Wavefront|Surface joining points vibrating in the same phase
Longitudinal wave|Particles vibrate parallel to the direction of wave propagation
Transverse wave|Particles vibrate perpendicular to the direction of wave propagation
Diffraction|Waves spread after passing through a narrow opening
Interference|Overlapping coherent waves produce reinforcement and cancellation""",
          'Which observation or definition matches {}?', 'Identify this wave concept. {}.')
    pairs("""Pinna|Collects sound waves at the entrance to the ear
Ultrasound|Sound beyond the upper frequency limit of normal human hearing
Infrasound|Sound below the lower frequency limit of normal human hearing
Echo|Distinct delayed repetition of a reflected sound
Doppler effect|Observed frequency changes because of relative motion along the line of sight
Pitch|Perception primarily determined by sound frequency
Timbre|Quality that distinguishes instruments playing the same note at equal loudness
Sonar|Locating underwater objects by timing reflected sound pulses
Compression|Region of locally increased pressure in a sound wave
Rarefaction|Region of locally decreased pressure in a sound wave
Beats|Periodic variation in loudness as two close sound frequencies overlap""",
          'Which description relates most directly to {}?', 'Which acoustics term matches this clue? {}.')
    pairs("""Principal focus of a concave mirror|Point where near-axis rays parallel to the principal axis meet after reflection
Refraction|Change of wave direction caused by a speed change at oblique incidence
Total internal reflection|All light reflects inside the denser medium above the critical angle
Dispersion|A prism separates white light into its component colours
Convex mirror|A diverging reflecting surface used to widen the field of view
Converging lens|Transparent element thicker at the centre that can focus sunlight in air
Concave lens|Thin-centred glass element that spreads parallel rays in air
Virtual image|Image formed where rays appear to meet without actually crossing
Real image|Image formed by converging rays that can be received on a screen
Normal|Reference line perpendicular to a surface at the incidence point
Critical angle|Incident angle in a denser medium for which the refracted angle is 90°""",
          'Which optics description matches {}?', 'Identify the optics concept. {}.')
    pairs("""Electromagnetic induction|A changing magnetic flux linkage produces an emf
Lenz’s law|An induced current opposes the flux change producing it
Step-up transformer|More secondary turns than primary turns raise the AC voltage
Step-down transformer|Fewer secondary turns than primary turns lower the AC voltage
AC generator|Mechanical rotation in a magnetic field produces alternating emf
Rectifier|Converts alternating current to one-directional current
Smoothing capacitor|Stores and releases charge to reduce rectifier output ripple
Forward-biased diode|Conducts readily when its p side is sufficiently positive relative to its n side
Transistor amplifier|A small input signal controls a larger output signal
AND gate|Digital output is high only when both inputs are high
NOT gate|Digital output is the opposite of the single input""",
          'Which description matches {}?', 'Identify the electrical concept or component. {}.')
    pairs("""Photon|A quantum of electromagnetic radiation with energy hf
Work function|Minimum energy needed to remove an electron from a metal surface
Threshold frequency|Lowest light frequency that can eject electrons in the single-photon model
Photoelectric effect|Emission of electrons when light of sufficient frequency strikes a surface
Emission spectrum|Bright lines produced by downward electron transitions
Absorption spectrum|Dark lines when specific wavelengths are removed from continuous light
Alpha radiation|Emission of helium nuclei with a charge of +2e
Beta-minus radiation|Emission of fast electrons during neutron-to-proton conversion
Gamma radiation|High-energy electromagnetic emission from an excited nucleus
Half-life|Time for the expected number of undecayed nuclei to halve
Background radiation|Counts detected even after the experimental radioactive source is removed""",
          'Which description belongs with {}?', 'Name the modern physics term. {}.')
    num(f'A pendulum makes {6*n} oscillations in 6 seconds. Find its frequency.',n,'Divide completed cycles by elapsed time.','Hz')
    num(f'In simple harmonic motion, angular frequency is {n} rad/s and amplitude is 2 m. Find maximum speed.',2*n,'Multiply angular frequency by amplitude.','m/s')
    num(f'A water wave has wavelength {n} m and period 2 s. What is its speed?',F(n,2),'Divide wavelength by period.','m/s',F(1,2))
    num(f'Adjacent crests are {n+1} cm apart. How far is it from the first crest to the sixth?',5*(n+1),'There are five complete wavelengths between these crests.','cm')
    num(f'A string fixed at both ends is {n} m long. Find the fundamental wavelength.',2*n,'The fundamental has half a wavelength between the ends.','m')
    num(f'An echo returns after {n/10:.1f} s. Sound travels at 340 m/s. How far away is the reflecting wall?',17*n,'Multiply the delay by the speed and halve the round-trip distance.','m',17)
    num(f'A sound wave of frequency {n*34} Hz travels at 340 m/s. Find its wavelength.',F(10,n),'Use speed divided by frequency.','m',F(1,n))
    num(f'A pipe open at both ends is {n*17} cm long. Find its fundamental frequency if sound travels at 340 m/s.',F(1000,n),'Convert length to metres and divide the sound speed by twice that length.','Hz',F(100,n))
    num(f'A ray makes an angle of {n*5}° with a plane mirror surface. Find the reflected angle to the normal.',90-n*5,'Subtract the angle to the surface from 90°. The reflected angle equals the incident angle.','°',5)
    num(f'A concave mirror has focal length {n+8} cm. What is its radius of curvature?',2*(n+8),'The radius is twice the focal length for paraxial rays.','cm')
    num(f'A concave mirror forms a real image {6*n} cm away for an object {3*n} cm away. Find its focal length.',2*n,'Use f = uv/(u + v) with positive distances for a real object and image.','cm')
    num(f'A converging lens has focal length {n*5} cm. Find its power.',F(20,n),'Take the reciprocal of focal length in metres.','D',F(2,n))
    num(f'A ray passes from air into a liquid. The sines of its incident and refracted angles are {0.6+y*.03:.2f} and 0.50. Find the liquid index using 1 for air.',round(1.2+.06*y,2),'Divide the incident sine by the refracted sine.','',.05)
    num(f'Light passes from a transparent solid of index {1.4+y*.05:.2f} into air of index 1. Find the sine of the critical angle as a fraction.',F(100,140+5*y),'Divide the smaller refractive index by the larger one.','',F(1,50))
    num(f'A diver is {3*n} m below a calm surface. With water index 4/3, find the apparent depth viewed from air near the normal.',F(9*n,4),'Divide actual depth by refractive index.','m',F(3,4))
    num(f'A prism deviates violet light by {45+n}° and red light by 45°. Find the angular dispersion.',n,'Subtract the two deviation angles.','°')
    num(f'A light beam has vacuum wavelength {400+20*y} nm. Find its wavelength inside glass of index 1.5.',F(2*(400+20*y),3),'Frequency is unchanged, so divide vacuum wavelength by refractive index.','nm',10)
    num(f'Flux through each turn of a {100*n}-turn coil changes by 0.02 Wb in 0.5 s. Find the average induced emf magnitude.',4*n,'Multiply turns by flux change per turn and divide by elapsed time.','V')
    num(f'An ideal transformer has 1000 primary turns and {50*n} secondary turns. Find the secondary voltage for 200 V AC input.',10*n,'Multiply input voltage by secondary turns divided by primary turns.','V',10)
    num(f'An ideal transformer takes {n} A at 120 V and supplies 30 V. Find its secondary current.',4*n,'Input and output powers match. Divide primary voltage times primary current by secondary voltage.','A')
    num(f'A sinusoidal current has peak value {n}√2 A. Find its rms value.',n,'Divide peak current by √2.','A')
    num(f'An AC supply produces {n*50} cycles in 5 seconds. Find its period in milliseconds.',F(100,n),'Divide 5000 milliseconds by the number of cycles.','ms',F(10,n))
    num(f'A pure resistor of {n} Ω carries 3 A rms. Find average power.',9*n,'Use rms current squared times resistance.','W',3)
    num(f'A transistor has current gain {20*n} and base current 2 mA in its active region. Find the collector current.',40*n,'Multiply current gain by base current.','mA',20)
    num(f'A full-wave rectifier receives a {25+n*5} Hz sinusoid. What is its ripple frequency?',50+n*10,'Both half cycles yield pulses, doubling the frequency.','Hz',10)
    num(f'A silicon diode with 0.7 V forward drop is in series with a 1 kΩ resistor and a {n}.7 V supply. Find forward current.',n,'Subtract the diode drop and divide by 1 kΩ.','mA')
    num(f'A photon has frequency {n} × 10¹⁴ Hz. Using h = 6.6 × 10⁻³⁴ J s, find its energy in units of 10⁻²⁰ J.',6.6*n,'Multiply the frequency by Planck’s constant. The powers of ten give the stated energy unit.','',.6)
    num(f'A photon of energy {n+3} eV strikes a metal of work function 3 eV. Find maximum photoelectron kinetic energy.',n,'Subtract the work function from the photon energy.','eV')
    num(f'A sample with a half-life of {n} days starts at 160 mg. How long until 20 mg remains?',3*n,'Halving 160 three times gives 20. Multiply the half-life by three.','days')
    num(f'A counter records {60*n+120} counts in one minute including a background of 2 counts per second. Find the net count rate.',n,'Divide the total by 60, then subtract the background rate.','counts/s')

def biology():
    pairs("""Dendrite|Receives most incoming synaptic signals on a typical neuron
Axon|Conducts impulses away from a neuron’s cell body
Myelin sheath|Insulates nerve fibres to speed conduction
Synaptic cleft|Narrow gap across which neurotransmitters diffuse
Cerebellum|Coordinates posture and fine movements
Medulla oblongata|Regulates automatic breathing and heart rate
Retina|Contains the eye’s light-sensitive receptors
Iris|Adjusts the diameter of the pupil
Cochlea|Contains sensory hair cells for hearing
Semicircular canals|Detect rotational movements of the head
Optic nerve|Carries visual impulses from the retina to the brain""",
          'Which description best matches this structure: {}?', 'Which structure fits this clue? {}.')
    pairs("""Insulin|Promotes glucose uptake by muscle and fat after a meal
Glucagon|Stimulates the liver to release glucose during fasting
ADH|Increases water reabsorption in kidney collecting ducts
Thyroxine|Thyroid hormone that regulates basal metabolic rate
Adrenaline|Adrenal medulla hormone that rapidly prepares the body for action
Growth hormone|Pituitary hormone that promotes growth of bones and tissues
TSH|Stimulates the thyroid gland to release thyroid hormones
FSH|Stimulates maturation of ovarian follicles
Oxytocin|Promotes uterine contractions during labour
Melatonin|Pineal hormone involved in the sleep cycle
Aldosterone|Adrenal cortex hormone promoting sodium retention by kidneys""",
          'Which action or source identifies the hormone {}?', 'Identify the hormone from its role. {}.')
    pairs("""Tendon|Connects a skeletal muscle to a bone
Ligament|Joins bone to bone across a joint
Articular cartilage|Smooth tissue covering bone ends at a movable joint
Synovial fluid|Liquid lubricant within a joint cavity
Red marrow|Produces most blood cells in healthy adults
Biceps brachii|Front upper-arm muscle that flexes the elbow
Triceps brachii|Back upper-arm muscle that extends the elbow
Epidermis|Outermost layer of the skin
Sweat gland|Releases watery fluid for evaporative cooling
Sebaceous gland|Produces oily sebum
Melanin|Pigment that absorbs ultraviolet radiation in the skin""",
          'Which description belongs beside {} in a human biology diagram?', 'Identify the missing diagram label. {}.')
    pairs("""Skull|Protects the brain
Rib cage|Encloses the heart and lungs
Vertebral column|Surrounds the spinal cord
Femur|Long bone of the thigh
Humerus|Long bone of the upper arm
Scapula|Flat triangular shoulder blade
Patella|Bone at the front of the knee
Clavicle|Collarbone joining shoulder to breastbone
Tibia|Large weight-bearing bone of the lower leg
Radius|Forearm bone on the thumb side in anatomical position
Fibula|Slender bone lateral to the tibia""",
          'Which anatomical clue correctly identifies the {}?', 'Name the skeletal structure. {}.')
    pairs("""Helicase|Unwinds the DNA double helix during replication
DNA polymerase|Adds nucleotides to a growing DNA strand
RNA polymerase|Synthesises RNA from a DNA template
Messenger RNA|Carries the transcribed coding message to ribosomes
Transfer RNA|Delivers specific amino acids during translation
Ribosome|Site where amino acids are linked during translation
Anticodon|Three-base sequence on tRNA that pairs with a codon
Codon|Three-base unit on mRNA read during translation
DNA ligase|Seals breaks between adjacent DNA fragments
Uracil|RNA base that usually replaces thymine
Deoxyribose|Five-carbon sugar in DNA""",
          'Which description matches the molecular term {}?', 'Which term fits this molecular role? {}.')
    pairs("""Genotype|Allele combination of an organism
Phenotype|Observable characteristics resulting from genes and environment
Homozygous|Having identical alleles at a particular locus
Heterozygous|Having different alleles at a particular locus
Codominance|Both alleles are fully expressed in a heterozygote
Incomplete dominance|A heterozygote displays an intermediate phenotype
Mutation|Change in the DNA sequence
Crossing over|Exchange between non-sister chromatids of homologous chromosomes
Independent assortment|Random orientation of different homologous pairs at metaphase I
Test cross|Cross with a homozygous recessive individual to infer genotype
Pedigree|Family diagram tracking inheritance across generations""",
          'A genetics glossary lists “{}”. Which definition fits?', 'What is the genetic term for this description? {}.')
    pairs("""Restriction enzyme|Cuts DNA at specific recognition sequences
Plasmid vector|Circular DNA carrier for inserting a gene into bacteria
PCR|Amplifies a selected DNA region through repeated cycles
Gel electrophoresis|Separates DNA fragments by movement through a gel
DNA profiling|Compares variable DNA regions to identify individuals
Plant tissue culture|Grows whole plants from small pieces of sterile plant tissue
Recombinant DNA|DNA constructed by joining genetic material from different sources
Selective breeding|Chooses parents for desirable inherited traits
Alcoholic fermentation|Yeast converts sugars into ethanol and carbon dioxide
Lactic fermentation|Bacteria convert milk sugar into acid in yoghurt production
Bioremediation|Uses living organisms to remove environmental pollutants""",
          'Which biotechnology description matches {}?', 'Which biotechnology concept is being used? {}.')
    pairs("""Genetic diversity|Variation among inherited traits within a species
Species richness|Number of different species recorded at a site
Ecosystem diversity|Variety of habitats such as reefs, grasslands and forests
In situ conservation|Protection of populations in their natural environment
Ex situ conservation|Conservation outside natural habitats, such as seed banks
Eutrophication|Excess nutrients stimulate algal growth and later oxygen loss
Desertification|Progressive degradation of dryland into less productive land
Deforestation|Large-scale removal of forest cover
Habitat fragmentation|Division of one continuous habitat into isolated patches
Biomagnification|Increasing pollutant concentration at higher feeding levels
Endemism|Natural restriction of a species to a particular geographic area""",
          'Which example or definition illustrates {}?', 'Which ecology term best describes this? {}.')
    # Distinct applications in the same seven units.
    pairs("""Pupil constriction|An observer walks from shade into bright sunlight
Lens becomes more convex|A reader shifts focus from a distant hill to a nearby page
Rod cells dominate|A person detects faint shapes on a moonless night
Cone cells distinguish wavelengths|A student sorts red and green beads in daylight
Blind spot|A small dot disappears when its image falls where the optic nerve exits
Accommodation failure for near objects|The lens loses elasticity with age
Eardrum vibrates|Sound pressure reaches the end of the ear canal
Ossicles transmit vibrations|The middle ear transfers motion from eardrum to oval window
Eustachian tube equalises pressure|Air pressure on both sides of the eardrum balances after swallowing
Cornea refracts incoming light|Light first bends substantially at the clear front surface of the eye
Tear film lubricates|Blinking spreads moisture over the exposed eye""",
          'Which observation best illustrates this sensory mechanism: {}?', 'Which mechanism best explains this observation? {}.')
    pairs("""Negative feedback|A rise in circulating thyroid hormone suppresses further TSH release
Positive feedback|Contractions stimulate more oxytocin, strengthening contractions
Endocrine secretion|A gland releases its messenger directly into blood
Exocrine secretion|A salivary gland releases fluid through a duct
Target cell specificity|Only cells bearing a matching receptor respond to a hormone
Homeostasis|Internal conditions remain within limits as surroundings change
Vasodilation|Skin arterioles widen to increase heat loss
Vasoconstriction|Skin arterioles narrow to reduce heat loss
Shivering|Rapid involuntary muscle contractions generate warmth
Evaporative cooling|Water leaving the skin as vapour takes heat with it
Insulation|A layer of fat slows heat transfer to the surroundings""",
          'Which situation best illustrates {}?', 'Name the most specific regulatory process described. {}.')
    pairs("""Hinge joint|Elbow bends and straightens mainly in one plane
Ball-and-socket joint|Shoulder permits movement about several axes
Pivot joint|First two neck vertebrae allow head rotation
Immovable joint|Adult skull sutures hold adjacent bones firmly together
Antagonistic muscle action|One muscle contracts while its opposing partner relaxes
Smooth muscle|Involuntary non-striated tissue moves food through the gut
Cardiac muscle|Branched striated tissue contracts rhythmically in the heart
Skeletal muscle|Voluntary striated fibres pull on bones
Keratin|Tough structural protein strengthens hair and nails
Dermis|Skin layer contains blood vessels and sensory endings beneath the epidermis
Hair erector muscle|Small contracting structure raises a hair and produces goosebumps""",
          'Which example matches this body structure or action: {}?', 'Which term explains the observation? {}.')
    pairs("""Deletion|One or more bases are lost from a DNA sequence
Insertion|An extra nucleotide is added within a DNA sequence
Substitution|A single nucleotide replaces another without changing sequence length
Silent mutation|A changed codon still specifies the same amino acid
Nonsense mutation|A codon for an amino acid becomes a premature stop signal
Missense mutation|A codon change replaces one amino acid with another
Inversion|A chromosome segment is reinserted in reverse orientation
Translocation|A chromosome segment moves to a nonhomologous chromosome
Duplication|A chromosome region appears as an extra repeated copy
Nondisjunction|A chromosome pair fails to separate in cell division
Frameshift|The reading groups downstream shift after a single-base loss""",
          'Which outcome most specifically describes {}?', 'Name this genetic event by its defining feature. {}.')
    bases = 'ACGT'
    template = 'TAC' + ''.join(bases[(y//k)%4] for k in (16,4,1))
    rna = template.translate(str.maketrans('ATGC','UACG'))
    ask(f'Transcribe the DNA template 3′-{template}-5′ into mRNA written 5′ to 3′.',rna,
        'Pair A with U, T with A, G with C and C with G.',template.replace('T','U'),rna[::-1],rna[:3]+'UUU')
    num(f'In double-stranded DNA, guanine forms {12+2*y}% of all bases. What percentage is adenine?',38-2*y,'G and C contribute equally. Divide the remaining percentage equally between A and T.','%')
    num(f'A DNA molecule has {100*n} base pairs. How many individual nucleotides does it contain?',200*n,'Each base pair contains two nucleotides.','',100)
    num(f'A translated mRNA region has {3*(n+20)} bases including a single final stop codon. How many amino acids are encoded?',n+19,'Divide by three and exclude the stop codon.')
    num(f'A DNA segment contains {n*10} A–T pairs and 20 G–C pairs. How many hydrogen bonds join the two strands?',20*n+60,'Each A–T pair has two bonds and each G–C pair has three.','',10)
    num(f'A skin cell of a species has {2*(n+6)} chromosomes. How many are in one normal gamete?',n+6,'Meiosis halves the diploid chromosome number.')
    num(f'An Aa × Aa cross produces {4*(n+3)} seedlings. How many are expected to be aa?',n+3,'One of four equally likely allele combinations is aa.')
    num(f'In a Tt × tt cross, T is completely dominant. Among {20*n} offspring how many are expected to show the dominant trait?',10*n,'Half inherit T from the heterozygous parent.','',5)
    num(f'A diploid nucleus contains {2*n+8} chromosomes. Immediately after DNA replication how many chromatids are present?',4*n+16,'Each duplicated chromosome has two sister chromatids.','',2)
    num(f'An ideal PCR starts with 3 DNA copies. How many copies are present after {n} perfect doubling cycles?',3*2**n,'Multiply the starting count by 2 raised to the cycle count.','',2**(n-1))
    num(f'A culture starts with {n*100} bacteria and doubles every 30 minutes. How many are present after 2 hours?',1600*n,'Four doublings multiply the initial population by sixteen.','',100)
    num(f'A circular plasmid has {n+2} distinct sites for one restriction enzyme. How many fragments follow complete cutting?',n+2,'For circular DNA, each cut contributes one fragment once all cuts are made.')
    num(f'A linear DNA molecule has {n+2} different cut sites. How many fragments follow complete digestion?',n+3,'The first cut makes two fragments. Each additional cut adds one.')
    num(f'A coastal survey records {n+12} bird species and 6 reptile species. What is the combined species richness?',n+18,'Add the counts of distinct species in the two non-overlapping groups.')
    num(f'A mangrove area falls from 200 hectares to {200-4*n} hectares. What percentage has been lost?',2*n,'Divide the lost area by the original 200 hectares and multiply by 100.','%')
    num(f'Each of 5 one-square-metre quadrats contains an average of {n} seedlings. Estimate the number across 80 m² of similar habitat.',80*n,'Multiply the mean density by the total area.','',10)

def chemistry():
    pairs("""Methane|CH₄
Ethene|CH₂=CH₂
Ethyne|HC≡CH
Propane|CH₃CH₂CH₃
But-1-ene|CH₂=CHCH₂CH₃
But-2-yne|CH₃C≡CCH₃
2-Methylpropane|(CH₃)₃CH
Propene|CH₂=CHCH₃
Pentane|CH₃(CH₂)₃CH₃
Propyne|CH₃C≡CH
2-Methylbutane|CH₃CH(CH₃)CH₂CH₃""",
          'Select the formula for {}.', 'Name the hydrocarbon {}.')
    pairs("""Addition|Two reactants combine across a multiple bond without loss of atoms
Substitution|An atom in a molecule is replaced by another atom
Cracking|Long hydrocarbon chains break into smaller useful molecules
Complete combustion|A hydrocarbon reacts with ample oxygen to give only carbon dioxide and water
Hydrogenation|Hydrogen adds across a carbon–carbon double bond
Hydration|Water adds across a double bond to give an alcohol
Dehydration|An alcohol loses water to produce an alkene
Addition polymerisation|Many alkene monomers join to make a long chain
Fractional distillation|A liquid mixture is separated by differences in boiling point
Isomerisation|One compound rearranges to another with the same molecular formula
Fermentation|Yeast converts glucose into ethanol and carbon dioxide""",
          'Which description defines {} most precisely?', 'Give the most specific name for this process. {}.')
    pairs("""Methanol|CH₃OH
Ethanol|CH₃CH₂OH
Propan-1-ol|CH₃CH₂CH₂OH
Propan-2-ol|CH₃CH(OH)CH₃
Phenol|C₆H₅OH
Methoxymethane|CH₃OCH₃
Methoxyethane|CH₃OCH₂CH₃
Ethoxyethane|CH₃CH₂OCH₂CH₃
Ethane-1,2-diol|HOCH₂CH₂OH
Glycerol|HOCH₂CH(OH)CH₂OH
2-Methylpropan-2-ol|(CH₃)₃COH""",
          'Which condensed structure represents {}?', 'Identify the oxygen-containing compound {}.')
    pairs("""Methanal|HCHO
Ethanal|CH₃CHO
Propanal|CH₃CH₂CHO
Propanone|CH₃COCH₃
Butan-2-one|CH₃COCH₂CH₃
Methanoic acid|HCOOH
Ethanoic acid|CH₃COOH
Propanoic acid|CH₃CH₂COOH
Methyl ethanoate|CH₃COOCH₃
Ethyl methanoate|HCOOCH₂CH₃
Butanal|CH₃CH₂CH₂CHO""",
          'Which carbonyl structure corresponds to {}?', 'Name this compound containing a carbonyl group: {}.')
    pairs("""Glucose|Simple sugar used directly in cell respiration
Starch|Main glucose storage polymer in plants
Glycogen|Branched glucose store in liver and muscle
Cellulose|Structural polysaccharide in plant cell walls
Sucrose|Disaccharide formed from glucose and fructose
Lactose|Milk sugar made of glucose and galactose
Maltose|Disaccharide made of two glucose units with an alpha-1,4 link
Triglyceride|Ester of glycerol with three fatty acids
Peptide bond|Link joining amino acids in a protein chain
Enzyme|Biological catalyst with a specific active site
Nucleotide|Building block comprising a sugar, phosphate and nitrogenous base""",
          'Which biochemical description matches {}?', 'Which biochemical term fits this description? {}.')
    pairs("""Boron|1s² 2s² 2p¹
Carbon|1s² 2s² 2p²
Nitrogen|1s² 2s² 2p³
Oxygen|1s² 2s² 2p⁴
Fluorine|1s² 2s² 2p⁵
Neon|1s² 2s² 2p⁶
Aluminium|[Ne] 3s² 3p¹
Silicon|[Ne] 3s² 3p²
Phosphorus|[Ne] 3s² 3p³
Sulfur|[Ne] 3s² 3p⁴
Chlorine|[Ne] 3s² 3p⁵""",
          'Select the ground-state configuration of a neutral atom of {}.', 'Which neutral element has configuration {}?')
    pairs("""Catalyst|Provides an alternative pathway with lower activation energy
Activation energy|Minimum energy barrier for a reaction pathway
Collision theory|Explains reaction rate through encounter frequency, energy and orientation
Rate constant|Proportionality factor k in a rate equation
Overall order|Sum of concentration exponents in a rate law
Dynamic equilibrium|Opposing reactions continue with equal rates in a closed system
Equilibrium constant|Fixed ratio of product to reactant activities raised to stoichiometric powers at equilibrium
Exothermic reaction|Releases heat at constant pressure
Endothermic reaction|Absorbs heat at constant pressure
Le Chatelier’s principle|Predicts how an equilibrium shifts to oppose a disturbance
Reaction intermediate|Species formed in one elementary step and consumed in another""",
          'Which definition best fits {}?', 'Identify the kinetics or equilibrium concept. {}.')
    pairs("""Isotopes|Atoms with the same proton count but different neutron counts
Alpha particle|Nucleus made of two protons and two neutrons
Beta-minus particle|Electron emitted in nuclear beta-minus decay
Gamma ray|High-energy photon emitted by a nucleus
Half-life|Time for half of a large population of unstable nuclei to decay
Nuclear fission|Heavy nucleus splits into lighter nuclei
Nuclear fusion|Light nuclei combine into a heavier nucleus
Mass number|Sum of protons and neutrons
Atomic number|Number of protons in the nucleus
Positron|Particle with electron mass and positive elementary charge
Becquerel|Unit equal to one nuclear decay per second""",
          'Which description identifies {}?', 'Which nuclear chemistry term fits? {}.')
    num(f'How many hydrogen atoms are in one open-chain alkane molecule with {n} carbon atoms?',2*n+2,'Use the alkane formula CₙH₂ₙ₊₂.')
    num(f'How many hydrogen atoms are in an acyclic hydrocarbon with {n+1} carbons and exactly one triple bond and no other multiple bonds?',2*n,'Use CₘH₂ₘ₋₂ with the given carbon count.')
    num(f'An unbranched alkane has {n+3} carbon atoms. How many carbon–carbon single bonds does it contain?',n+2,'Connecting a chain of atoms requires one fewer links than atoms.')
    num(f'How many moles of CO₂ form from complete combustion of {n} mol of propane?',3*n,'Each propane molecule contains three carbon atoms.','mol')
    num(f'How many moles of H₂ are needed to fully hydrogenate {n+2} mol of ethyne to ethane?',2*(n+2),'A triple bond takes two molecules of hydrogen to become a single bond.','mol')
    num(f'Find the molar mass of a saturated open-chain monohydric alcohol containing {n} carbon atoms. Use C = 12, H = 1 and O = 16.',14*n+18,'For CₙH₂ₙ₊₂O add 12n, 2n + 2 and 16.','g/mol',2)
    num(f'How many moles of ethanol form from complete alcoholic fermentation of {n+3} mol of glucose?',2*(n+3),'One mole of glucose forms two moles each of ethanol and CO₂.','mol')
    num(f'Under complete esterification, {n} mol of ethanoic acid reacts with excess ethanol. How many grams of water form if water is 18 g/mol?',18*n,'Each mole of acid forms one mole of water. Multiply by its molar mass.','g',9)
    num(f'How many oxygen atoms occur in {n+1} molecules of a saturated monocarboxylic acid containing no other functional groups?',2*(n+1),'Each carboxyl group contains two oxygen atoms.')
    num(f'How many peptide bonds link {n+6} amino acids in a single unbranched, noncyclic peptide?',n+5,'Every adjacent pair shares one bond, so subtract one from the unit count.')
    num(f'How many moles of fatty acids form after complete acid hydrolysis of {n+1} mol of triglyceride?',3*(n+1),'Each triglyceride contains three ester linkages to fatty acids.','mol')
    num(f'A sample contains {n} molecules of P₄. How many phosphorus atoms does it contain?',4*n,'Each molecule has four phosphorus atoms.')
    num(f'How many valence electrons are contributed by the oxygen atoms in {n} molecules of O₂?',12*n,'Each oxygen atom contributes six valence electrons and each molecule has two atoms.')
    num(f'A reaction releases {n*15} cm³ of gas over 15 s. Find its average volume production rate.',n,'Divide the gas volume by the elapsed time.','cm³/s')
    num(f'For rate = k[A]², by what factor does rate change when [A] becomes {n} times its original value?',n*n,'Square the concentration multiplier because the reaction is second order in A.')
    num(f'A first-order reaction has k = 0.2 s⁻¹ and [A] = {n} mol/L. Find its rate.',F(n,5),'Multiply the first-order rate constant by concentration.','mol/L/s',F(1,5))
    num(f'The energy barrier falls from {90+n} to 70 kJ/mol with a catalyst. Find the decrease.',20+n,'Subtract the catalysed activation energy from the original value.','kJ/mol',5)
    num(f'For H₂ + I₂ ⇌ 2HI, equilibrium concentrations in mol/L are [H₂] = [I₂] = 0.1 and [HI] = {n/10:.1f}. Find Kc.',n*n,'Square the HI concentration and divide by the product of the H₂ and I₂ concentrations.')
    num(f'For A ⇌ B at equilibrium, [A] = 0.20 mol/L and Kc = {n}. Find [B].',F(n,5),'Rearrange Kc = [B]/[A] to multiply Kc by [A].','mol/L',F(1,5))
    num(f'At equilibrium, {5*n} mol of a gas occupies 5 L. What concentration should be used in the Kc expression?',n,'Divide equilibrium moles by the volume in litres.','mol/L')
    num(f'An isotope has {n+8} protons and {n+10} neutrons. Find its mass number.',2*n+18,'Add the numbers of protons and neutrons.')
    num(f'An isotope with mass number {220+y} emits one alpha particle. Find the daughter mass number.',216+y,'An alpha particle carries away four nucleons.')
    num(f'A nucleus with atomic number {30+y} undergoes beta-minus decay. Find the daughter atomic number.',31+y,'One neutron becomes a proton, increasing the atomic number by one.')
    num(f'A radioactive sample initially contains {16*n} g of an isotope. What mass of that isotope remains after four half-lives?',n,'Four halvings divide the original mass by 16.','g')


# Record linked halves so reverse questions stay in separate editions.
paired = set()
for y in range(11):
    n = y + 2
    for subject, generate in [('Mathematics', maths), ('Chemistry', chemistry),
                              ('Biology', biology), ('Physics', physics)]:
        items = []
        generate()
        if len(items) != 40:
            raise ValueError((subject, len(items)))
        bank.append(dict(title=subject, year=str(2015+y), items=items))

# Independently permute the eleven variants of each task across the years.
for title in sorted({t['title'] for t in bank}):
    papers = [test['items'] for test in bank if test['title'] == title]
    for column in range(40):
        if (title, column-1) not in paired:
            order = rng.sample(range(11), 11)
        variants = [paper[column] for paper in papers]
        for index, paper in enumerate(papers):
            paper[column] = variants[order[index]]

(root / 'practice-years.js').write_bytes(('window.practiceYears = ' +
    json.dumps(bank, ensure_ascii=False, separators=(',', ':')) + '\n').encode())
print(len(bank), 'editions,', len(seen), 'unique prompts')
