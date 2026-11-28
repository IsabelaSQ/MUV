<?php

namespace Database\Seeders;

use App\Models\CoachingRequest;
use App\Models\Payment;
use App\Models\Post;
use App\Models\Review;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Dados fictícios para a banca testar a plataforma.
 * Todas as contas de demonstração usam a senha definida em DEMO_PASSWORD.
 */
class DemoSeeder extends Seeder
{
    public const DEMO_PASSWORD = 'muv12345';

    private const WOMEN_PHOTOS = [
        '1534528741775-53994a69daeb', '1524504388940-b1c1722653e1', '1517841905240-472988babdf9',
        '1531123897727-8f129e1688ce', '1494790108377-be9c29b29330', '1438761681033-6461ffad8d80',
        '1544005313-94ddf0286df2', '1580489944761-15a19d654956', '1573496359142-b8d87734a5a2',
        '1487412720507-e7ab37603c6f', '1508214751196-bcfd4ca60f91', '1489424731084-a5d8b219a5bb',
        '1499952127939-9bbf5af6c51c', '1529626455594-4ff0802cfb7e', '1546961329-78bef0414d7c',
        '1554151228-14d9def656e4',
    ];

    private const MEN_PHOTOS = [
        '1500648767791-00dcc994a43e', '1506794778202-cad84cf45f1d', '1535713875002-d1d0cf377fde',
        '1507003211169-0a1dd7228f2d', '1472099645785-5658abf4ff4e', '1519085360753-af0119f7cbe7',
        '1539571696357-5a69c17a67c6', '1492562080023-ab3db95bfbce', '1463453091185-61582044d556',
        '1504257432389-52343af06ae3', '1522075469751-3a6694fb2f61', '1531427186611-ecfd6d936c79',
        '1528892952291-009c663ce843', '1557862921-37829c790f19',
    ];

    private const COVERS = [
        '1538805060514-97d9cc17730c', '1517836357463-d25dfeac3438', '1506126613408-eca07ce68773',
        '1530549387789-4c1017266635', '1552674605-db6ffd4facb5', '1518611012118-696072aa579a',
    ];

    /**
     * nome, gênero, modalidade, destaque, formatos, nível, preço, disponibilidade, cidade, apresentação
     *
     * @var list<array{0: string, 1: string, 2: string, 3: string, 4: list<string>, 5: string, 6: int, 7: string, 8: string, 9: string}>
     */
    private const COACHES = [
        ['Marina Costa', 'f', 'Corrida de rua', 'Corrida • 5 km a maratona', ['Remoto', 'Presencial'], 'Iniciante a avançado', 220, 'Noite', 'Joinville, SC', 'Treinadora de corrida com foco em evolução consistente, preparação para provas e uma rotina possível para cada atleta.'],
        ['Carla Ribeiro', 'f', 'Treinamento funcional', 'Funcional • Condicionamento • Mobilidade', ['Remoto', 'Presencial', 'Híbrido'], 'Todos os níveis', 195, 'Manhã', 'Joinville, SC', 'Treinadora de funcional que monta treinos curtos e eficientes para quem tem pouco tempo e quer ganhar disposição.'],
        ['Rafael Mendes', 'm', 'Musculação', 'Força • Hipertrofia • Funcional', ['Remoto', 'Híbrido'], 'Todos os níveis', 180, 'Tarde', 'São Paulo, SP', 'Treinador com planos progressivos de força e condicionamento, acompanhamento semanal e ajustes de carga.'],
        ['Camila Nunes', 'f', 'Natação', 'Técnica • Águas abertas • Triatlo', ['Remoto', 'Híbrido'], 'Intermediário', 260, 'Manhã', 'Florianópolis, SC', 'Especialista em técnica de nado e preparação para águas abertas. Atende de forma remota, com análise de vídeos.'],
        ['Bruno Lima', 'm', 'Treinamento funcional', 'Mobilidade • Condicionamento', ['Presencial', 'Híbrido'], 'Iniciante', 150, 'Noite', 'Curitiba, PR', 'Treinador de funcional com treinos objetivos para ganhar força e mobilidade, respeitando a rotina de cada pessoa.'],
        ['Ana Ferreira', 'f', 'Triatlo', 'Natação • Ciclismo • Corrida', ['Remoto'], 'Avançado', 320, 'Fins de semana', 'Florianópolis, SC', 'Treinadora de triatlo com acompanhamento integrado, planejamento semanal e revisão de metas para provas.'],
        ['Diego Rocha', 'm', 'Artes marciais', 'Preparação física • Kickboxing', ['Remoto', 'Presencial'], 'Todos os níveis', 200, 'Noite', 'São Paulo, SP', 'Treinador de preparação física para atletas de combate: potência, resistência e recuperação.'],
        ['Sofia Almeida', 'f', 'Yoga', 'Mobilidade • Respiração • Iniciantes', ['Remoto', 'Presencial'], 'Iniciante', 190, 'Manhã', 'Joinville, SC', 'Professora de yoga e mobilidade com aulas adaptadas à rotina e ao momento de cada aluno.'],
        ['Pedro Costa', 'm', 'Ciclismo', 'Estrada • Endurance • Técnica', ['Remoto', 'Híbrido'], 'Intermediário', 240, 'Fins de semana', 'Curitiba, PR', 'Treinador de ciclismo que planeja a evolução de quem quer pedalar mais longe com consistência.'],
        ['Julia Mendes', 'f', 'Musculação', 'Força • Potência • Técnica', ['Remoto', 'Presencial'], 'Todos os níveis', 210, 'Tarde', 'Joinville, SC', 'Treinadora de força com progressão individual, foco em técnica e feedback contínuo.'],
        ['Beatriz Souza', 'f', 'Natação', 'Técnica • Condicionamento • Adultos', ['Remoto', 'Híbrido'], 'Iniciante', 205, 'Noite', 'São Paulo, SP', 'Professora de natação para adultos que querem aprender a nadar ou ganhar confiança na água.'],
        ['Caio Martins', 'm', 'Artes marciais', 'Preparação física • Muay thai', ['Presencial', 'Híbrido'], 'Intermediário', 230, 'Tarde', 'Joinville, SC', 'Treinador de preparação física para modalidades de combate e condicionamento geral.'],
        ['Lívia Rocha', 'f', 'Mobilidade', 'Flexibilidade • Mobilidade • Bem-estar', ['Remoto', 'Presencial'], 'Todos os níveis', 175, 'Manhã', 'Curitiba, PR', 'Treinadora de mobilidade com rotinas que se adaptam aos objetivos e à recuperação de cada aluno.'],
        ['André Ribeiro', 'm', 'Ciclismo', 'Estrada • Provas • Potência', ['Remoto', 'Híbrido'], 'Avançado', 290, 'Manhã', 'Florianópolis, SC', 'Treinador de ciclismo com revisão de rotina, treinos por potência e preparação para provas.'],
        ['Fernanda Alves', 'f', 'Corrida de rua', 'Corrida • 5 km a meia maratona', ['Remoto', 'Presencial'], 'Todos os níveis', 245, 'Manhã', 'São Paulo, SP', 'Treinadora de corrida com planos progressivos, check-ins semanais e preparação para provas.'],
        ['Marcos Silva', 'm', 'Musculação', 'Força • Condicionamento • Técnica', ['Remoto', 'Presencial'], 'Intermediário', 195, 'Noite', 'Curitiba, PR', 'Treinador de força com progressão gradual e atenção à execução de cada movimento.'],
        ['Paula Mendes', 'f', 'Corrida de rua', 'Corrida • Ritmo • Primeira prova', ['Remoto', 'Presencial'], 'Intermediário', 230, 'Tarde', 'Joinville, SC', 'Treinadora de corrida com acompanhamento próximo para quem quer completar a primeira prova.'],
        ['Gustavo Nunes', 'm', 'Musculação', 'Força • Hipertrofia • Técnica', ['Remoto', 'Presencial'], 'Avançado', 215, 'Tarde', 'São Paulo, SP', 'Treinador de musculação com foco em hipertrofia, execução correta e evolução de carga.'],
        ['Helena Castro', 'f', 'Pilates', 'Postura • Mobilidade • Bem-estar', ['Remoto', 'Presencial'], 'Todos os níveis', 200, 'Noite', 'Curitiba, PR', 'Instrutora de pilates com sessões para desenvolver força, mobilidade e consciência corporal.'],
        ['Ricardo Azevedo', 'm', 'Triatlo', 'Natação • Ciclismo • Corrida', ['Remoto', 'Híbrido'], 'Avançado', 280, 'Fins de semana', 'Joinville, SC', 'Treinador de triatlo com planejamento integrado para evoluir nas três modalidades.'],
        ['Renan Lima', 'm', 'Mobilidade', 'Flexibilidade • Recuperação • Movimento', ['Remoto', 'Presencial'], 'Todos os níveis', 185, 'Tarde', 'Curitiba, PR', 'Treinador de mobilidade com rotinas pensadas para apoiar o treino e a recuperação.'],
        ['Larissa Teixeira', 'f', 'Pilates', 'Core • Postura • Gestantes', ['Presencial', 'Híbrido'], 'Iniciante', 210, 'Manhã', 'Florianópolis, SC', 'Instrutora de pilates que trabalha postura, core e bem-estar com aulas individuais.'],
        ['Thiago Barbosa', 'm', 'Corrida de rua', 'Corrida • Trail • Montanha', ['Remoto'], 'Avançado', 265, 'Fins de semana', 'Florianópolis, SC', 'Treinador de corrida de montanha e trail run, com foco em resistência e técnica de subida.'],
        ['Natália Freitas', 'f', 'Yoga', 'Vinyasa • Força • Respiração', ['Remoto', 'Presencial'], 'Intermediário', 180, 'Noite', 'São Paulo, SP', 'Professora de yoga com aulas dinâmicas que unem força, respiração e equilíbrio.'],
        ['Eduardo Moura', 'm', 'Natação', 'Técnica • Velocidade • Master', ['Presencial', 'Híbrido'], 'Avançado', 250, 'Manhã', 'Joinville, SC', 'Treinador de natação master para quem quer competir e nadar com mais eficiência.'],
        ['Gabriela Duarte', 'f', 'Triatlo', 'Sprint • Olímpico • Iniciantes', ['Remoto', 'Híbrido'], 'Iniciante', 270, 'Tarde', 'Curitiba, PR', 'Treinadora de triatlo para quem vai fazer a primeira prova sprint com segurança.'],
        ['Vinícius Campos', 'm', 'Treinamento funcional', 'Funcional • HIIT • Emagrecimento', ['Remoto', 'Presencial'], 'Todos os níveis', 165, 'Noite', 'São Paulo, SP', 'Treinador de funcional com treinos intensos e curtos para ganhar condicionamento.'],
        ['Patrícia Lopes', 'f', 'Ciclismo', 'Mountain bike • Técnica • Iniciantes', ['Presencial', 'Híbrido'], 'Iniciante', 220, 'Fins de semana', 'Joinville, SC', 'Treinadora de mountain bike que ensina técnica e segurança para quem está começando nas trilhas.'],
    ];

    private const REVIEW_AUTHORS = ['Aline Santos', 'Felipe Oliveira', 'Letícia Martins', 'Daniel Pereira', 'Priscila Gomes', 'Mateus Cardoso', 'Renata Vieira', 'Arthur Ramos', 'Elisa Monteiro', 'Samuel Tavares'];

    private const REVIEW_COMMENTS = [
        [5, 'Os treinos cabem na minha rotina e as orientações são muito claras. Evoluí bem mais do que esperava.'],
        [5, 'Atenção de verdade: responde rápido e ajusta o plano sempre que a semana muda.'],
        [4, 'Ótimo acompanhamento. Só senti falta de mais variedade nos treinos no começo, mas depois ficou ótimo.'],
        [5, 'Me ajudou a voltar a treinar depois de uma lesão com muito cuidado e paciência.'],
        [4, 'Profissional muito preparado, explica o porquê de cada treino. Recomendo.'],
        [5, 'Consegui completar meu objetivo dentro do prazo. A conversa inicial alinhou tudo.'],
    ];

    public function run(): void
    {
        $coaches = $this->createCoaches();
        $this->createReviews($coaches);
        $this->createPosts($coaches);
        $this->createAccounts($coaches);
    }

    /**
     * @return array<string, User>
     */
    private function createCoaches(): array
    {
        $coaches = [];
        $womanIndex = 0;
        $manIndex = 0;

        foreach (self::COACHES as $index => [$name, $gender, $sport, $headline, $formats, $level, $price, $availability, $city, $about]) {
            $photo = $gender === 'f'
                ? self::WOMEN_PHOTOS[$womanIndex++ % count(self::WOMEN_PHOTOS)]
                : self::MEN_PHOTOS[$manIndex++ % count(self::MEN_PHOTOS)];

            $coach = User::create([
                'name' => $name,
                'email' => $this->demoEmail($name),
                'password' => self::DEMO_PASSWORD,
                'role' => 'coach',
                'active_mode' => 'coach',
                'avatar_url' => $this->unsplash($photo, 600, 600),
                'cover_url' => $this->unsplash(self::COVERS[$index % count(self::COVERS)], 1400, 500),
                'city' => $city,
                'bio' => $about,
                'credential_number' => sprintf('CREF %06d-G/SC', 10000 + $index * 137),
                'credential_status' => 'valid',
                'credential_reviewed_at' => now()->subMonths(2),
            ]);
            $coach->athleteProfile()->create();
            $coach->coachProfile()->create([
                'gender' => $gender === 'f' ? 'feminino' : 'masculino',
                'sport' => $sport,
                'headline' => $headline,
                'about' => $about,
                'formats' => $formats,
                'level' => $level,
                'price' => $price,
                'availability' => $availability,
            ]);

            $coaches[$name] = $coach;
        }

        return $coaches;
    }

    /**
     * @param  array<string, User>  $coaches
     */
    private function createReviews(array $coaches): void
    {
        $counter = 0;

        foreach (array_values($coaches) as $index => $coach) {
            $total = 3 + ($index % 3);
            for ($i = 0; $i < $total; $i++, $counter++) {
                [$rating, $comment] = self::REVIEW_COMMENTS[$counter % count(self::REVIEW_COMMENTS)];
                Review::create([
                    'coach_id' => $coach->id,
                    'author_name' => self::REVIEW_AUTHORS[$counter % count(self::REVIEW_AUTHORS)],
                    'rating' => $rating,
                    'comment' => $comment,
                    'created_at' => now()->subDays(5 + $counter * 3),
                ]);
            }
        }
    }

    /**
     * @param  array<string, User>  $coaches
     */
    private function createPosts(array $coaches): void
    {
        foreach (DemoPosts::editorial() as $index => $post) {
            Post::create($post + [
                'author_id' => null,
                'cover_url' => $this->unsplash(self::COVERS[$index % count(self::COVERS)], 900, 500),
                'created_at' => now()->subDays(20 + $index),
            ]);
        }

        foreach (DemoPosts::byCoach() as $coachName => $posts) {
            foreach ($posts as $index => $post) {
                Post::create($post + [
                    'author_id' => $coaches[$coachName]->id,
                    'cover_url' => $this->unsplash(self::COVERS[($index + 2) % count(self::COVERS)], 900, 500),
                    'created_at' => now()->subDays(3 + $index * 4),
                ]);
            }
        }
    }

    /**
     * @param  array<string, User>  $coaches
     */
    private function createAccounts(array $coaches): void
    {
        User::create([
            'name' => 'Administração MUV',
            'email' => 'admin@muv.test',
            'password' => self::DEMO_PASSWORD,
            'role' => 'admin',
        ]);

        $lucas = $this->athlete('Lucas Vasconcelos', 'lucas@muv.test', $this->unsplash('1566492031773-4f4e44671857', 300, 300), [
            'modality' => 'Corrida de rua', 'level' => 'Intermediário', 'goal' => 'Preparar para uma prova',
            'budget' => 'R$ 181 a R$ 250', 'format' => 'Remoto', 'availability' => 'Noite',
        ]);
        $this->athlete('Júlia Prado', 'julia@muv.test', null, []);
        $beatriz = $this->athlete('Beatriz Almeida', 'beatriz@muv.test', $this->unsplash('1567532939604-b6b5b0db2604', 300, 300), [
            'modality' => 'Corrida de rua', 'level' => 'Iniciante', 'goal' => 'Melhorar condicionamento',
            'budget' => 'Até R$ 180', 'format' => 'Remoto', 'availability' => 'Noite',
        ]);
        $otavio = $this->athlete('Otávio Ramos', 'otavio@muv.test', $this->unsplash('1568602471122-7832951cc4c5', 300, 300), [
            'modality' => 'Corrida de rua', 'level' => 'Avançado', 'goal' => 'Preparar para uma prova',
            'budget' => 'R$ 251 a R$ 350', 'format' => 'Híbrido', 'availability' => 'Manhã',
        ]);

        $marina = $coaches['Marina Costa'];

        $active = CoachingRequest::create([
            'athlete_id' => $lucas->id,
            'coach_id' => $marina->id,
            'status' => 'active',
            'goal' => 'Quero correr minha primeira prova de 10 km.',
            'offer_plan' => 'Acompanhamento mensal',
            'offer_price' => 220,
            'offer_format' => 'Remoto',
            'offer_frequency' => 'Check-in semanal',
            'paid_until' => now()->addDays(18),
            'created_at' => now()->subDays(14),
        ]);
        $active->addSystemMessage('Pagamento confirmado. Acompanhamento ativo por 30 dias.');
        $active->messages()->create(['sender_id' => $marina->id, 'body' => 'Oi, Lucas! Já deixei os treinos da semana no app. Qualquer dúvida, me chama por aqui.']);
        $active->messages()->create(['sender_id' => $lucas->id, 'body' => 'Perfeito, Marina! Quarta consigo fazer o intervalado no fim da tarde.']);

        Payment::create([
            'type' => 'coaching',
            'payer_id' => $lucas->id,
            'payee_id' => $marina->id,
            'coaching_request_id' => $active->id,
            'description' => 'Acompanhamento mensal com Marina Costa',
            'amount_cents' => 22000,
            'platform_fee_cents' => 3300,
            'status' => 'approved',
            'provider' => 'simulado',
            'payment_method' => 'master',
            'provider_status_detail' => 'accredited',
            'paid_at' => now()->subDays(12),
            'created_at' => now()->subDays(12),
        ]);

        $new = CoachingRequest::create([
            'athlete_id' => $beatriz->id,
            'coach_id' => $marina->id,
            'goal' => 'Quero voltar a correr 5 km sem parar.',
            'created_at' => now()->subHours(20),
        ]);
        $new->addSystemMessage('Solicitação enviada. O treinador tem até 3 dias para responder.');
        $new->messages()->create(['sender_id' => $beatriz->id, 'body' => 'Quero voltar a correr 5 km sem parar.']);

        $ongoing = CoachingRequest::create([
            'athlete_id' => $otavio->id,
            'coach_id' => $marina->id,
            'status' => 'ongoing',
            'goal' => 'Baixar meu tempo na meia maratona.',
            'created_at' => now()->subDays(1),
        ]);
        $ongoing->addSystemMessage('Solicitação enviada. O treinador tem até 3 dias para responder.');
        $ongoing->messages()->create(['sender_id' => $otavio->id, 'body' => 'Baixar meu tempo na meia maratona.']);
        $ongoing->messages()->create(['sender_id' => $marina->id, 'body' => 'Olá! Vi sua solicitação. Me conte um pouco sobre seus objetivos e sua rotina.']);
        $ongoing->messages()->create(['sender_id' => $otavio->id, 'body' => 'Treino 4x por semana pela manhã, minha prova é em março.']);

        User::create([
            'name' => 'Henrique Prates',
            'email' => 'henrique@muv.test',
            'password' => self::DEMO_PASSWORD,
            'role' => 'coach',
            'active_mode' => 'coach',
            'credential_number' => 'CREF 054321-G/SC',
            'credential_status' => 'pending',
        ])->coachProfile()->create(['sport' => 'Corrida de rua', 'formats' => ['Remoto'], 'gender' => 'masculino']);
    }

    /**
     * @param  array<string, string>  $profile
     */
    private function athlete(string $name, string $email, ?string $avatarUrl, array $profile): User
    {
        $user = User::create([
            'name' => $name,
            'email' => $email,
            'password' => self::DEMO_PASSWORD,
            'role' => 'athlete',
            'avatar_url' => $avatarUrl,
            'city' => 'Joinville, SC',
        ]);
        $user->athleteProfile()->create($profile);

        return $user;
    }

    private function demoEmail(string $name): string
    {
        return str($name)->ascii()->lower()->replace(' ', '.')->append('@muv.test')->toString();
    }

    private function unsplash(string $photoId, int $width, int $height): string
    {
        return "https://images.unsplash.com/photo-{$photoId}?auto=format&fit=crop&w={$width}&h={$height}&q=80";
    }
}
